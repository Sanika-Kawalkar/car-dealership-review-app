from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Dealer, Review


class DealershipApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.dealer = Dealer.objects.create(
            name='Prairie Motors',
            city='Wichita',
            state='Kansas',
            address='1 Main Street',
            phone='316-555-0100',
            description='A local dealership.',
        )

    def test_dealers_can_be_listed_filtered_and_retrieved(self):
        self.assertEqual(self.client.get('/api/dealers/').status_code, 200)
        filtered = self.client.get('/api/dealers/?state=kansas')
        self.assertEqual(filtered.status_code, 200)
        self.assertEqual(len(filtered.data), 1)
        self.assertEqual(
            self.client.get(f'/api/dealers/{self.dealer.id}/').data['name'],
            'Prairie Motors',
        )

    def test_review_creation_requires_login_and_uses_logged_in_username(self):
        payload = {
            'dealer': self.dealer.id,
            'review_text': 'Helpful staff and a smooth visit.',
            'rating': 5,
        }
        self.assertEqual(self.client.post('/api/reviews/', payload).status_code, 403)

        user = get_user_model().objects.create_user(username='driver', password='safe-test-password')
        self.client.force_authenticate(user=user)
        response = self.client.post('/api/reviews/', payload)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['reviewer_name'], 'driver')
        self.assertEqual(Review.objects.count(), 1)
        self.assertEqual(self.client.get('/api/reviews/').data[0]['dealer'], self.dealer.id)
        self.assertEqual(
            len(self.client.get(f'/api/reviews/?dealer={self.dealer.id}').data),
            1,
        )
        self.assertEqual(self.client.get('/api/reviews/?dealer=not-an-id').status_code, 400)
        self.assertEqual(
            self.client.post('/api/reviews/', {**payload, 'rating': 6}).status_code,
            400,
        )

    def test_user_can_register_and_log_in_with_csrf(self):
        csrf_client = APIClient(enforce_csrf_checks=True)
        csrf_client.get('/api/auth/csrf/')
        csrf_token = csrf_client.cookies['csrftoken'].value
        response = csrf_client.post(
            '/api/auth/register/',
            {'username': 'new-driver', 'email': '', 'password': 'long-and-unique-test-password-2026'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['authenticated'])
        self.assertEqual(csrf_client.get('/api/auth/me/').data['user']['username'], 'new-driver')

        csrf_token = csrf_client.cookies['csrftoken'].value
        logout_response = csrf_client.post(
            '/api/auth/logout/', {}, format='json', HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(logout_response.status_code, 200)
        csrf_token = csrf_client.cookies['csrftoken'].value
        login_response = csrf_client.post(
            '/api/auth/login/',
            {'username': 'new-driver', 'password': 'long-and-unique-test-password-2026'},
            format='json',
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(login_response.status_code, 200)

    def test_sentiment_endpoint_validates_and_classifies_review_text(self):
        response = self.client.post(
            '/api/reviews/sentiment/',
            {'text': 'Friendly and helpful staff, a great visit.'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['sentiment'], 'positive')
        self.assertEqual(response.data['score'], 3)
        self.assertEqual(
            self.client.post('/api/reviews/sentiment/', {'text': '  '}, format='json').status_code,
            400,
        )
