import re
from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Dealer, Review
from .serializers import DealerSerializer, RegistrationSerializer, ReviewSerializer


class DealerListView(generics.ListAPIView):
    serializer_class = DealerSerializer

    def get_queryset(self):
        dealers = Dealer.objects.prefetch_related('reviews')
        state = self.request.query_params.get('state')
        if state:
            dealers = dealers.filter(state__iexact=state.strip())
        return dealers


class DealerDetailView(generics.RetrieveAPIView):
    queryset = Dealer.objects.prefetch_related('reviews')
    serializer_class = DealerSerializer


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_queryset(self):
        reviews = Review.objects.select_related('dealer')
        dealer_id = self.request.query_params.get('dealer')
        if dealer_id:
            try:
                dealer_id = int(dealer_id)
            except ValueError as error:
                raise ValidationError({'dealer': 'Enter a valid dealership ID.'}) from error
            if dealer_id < 1:
                raise ValidationError({'dealer': 'Enter a valid dealership ID.'})
            reviews = reviews.filter(dealer_id=dealer_id)
        return reviews

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def perform_create(self, serializer):
        serializer.save(reviewer_name=self.request.user.get_username())


@ensure_csrf_cookie
@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_cookie(request):
    return Response({'csrfToken': get_token(request)})


@api_view(['GET'])
@permission_classes([AllowAny])
def current_user(request):
    user = request.user
    if not user.is_authenticated:
        return Response({'authenticated': False, 'user': None})
    return Response({
        'authenticated': True,
        'user': {'id': user.id, 'username': user.get_username(), 'email': user.email},
    })


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegistrationSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    user = serializer.save()
    login(request, user)
    return Response(
        {'authenticated': True, 'user': {
            'id': user.id, 'username': user.get_username(), 'email': user.email,
        }},
        status=status.HTTP_201_CREATED,
    )


@csrf_protect
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')
    if not username or not password:
        return Response(
            {'detail': 'Enter both your username and password.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    user = authenticate(request, username=username, password=password)
    if user is None:
        return Response(
            {'detail': 'The username or password is incorrect.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    login(request, user)
    return Response({
        'authenticated': True,
        'user': {'id': user.id, 'username': user.get_username(), 'email': user.email},
    })


@csrf_protect
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({'authenticated': False})


class SentimentView(APIView):
    permission_classes = [AllowAny]

    positive_words = {
        'amazing', 'best', 'clean', 'excellent', 'friendly', 'great', 'helpful',
        'honest', 'love', 'professional', 'recommend', 'smooth', 'wonderful',
    }
    negative_words = {
        'angry', 'awful', 'bad', 'dirty', 'disappointed', 'hate', 'horrible',
        'never', 'poor', 'rude', 'slow', 'terrible', 'unhelpful', 'worse',
    }

    def post(self, request):
        text = request.data.get('text')
        if not isinstance(text, str) or not text.strip():
            return Response(
                {'text': ['Enter review text to analyze.']},
                status=status.HTTP_400_BAD_REQUEST,
            )
        words = re.findall(r"[a-z']+", text.lower())
        score = sum(word in self.positive_words for word in words)
        score -= sum(word in self.negative_words for word in words)
        sentiment = 'positive' if score > 0 else 'negative' if score < 0 else 'neutral'
        return Response({'sentiment': sentiment, 'score': score})
