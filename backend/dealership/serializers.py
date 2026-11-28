from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import Dealer, Review

User = get_user_model()


class ReviewSerializer(serializers.ModelSerializer):
    review_text = serializers.CharField(min_length=5, max_length=2000)

    class Meta:
        model = Review
        fields = ('id', 'dealer', 'reviewer_name', 'review_text', 'rating', 'created_at')
        read_only_fields = ('id', 'reviewer_name', 'created_at')


class DealerSerializer(serializers.ModelSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)
    review_count = serializers.IntegerField(source='reviews.count', read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Dealer
        fields = (
            'id', 'name', 'city', 'state', 'address', 'phone', 'description',
            'reviews', 'review_count', 'average_rating',
        )

    def get_average_rating(self, dealer):
        ratings = [review.rating for review in dealer.reviews.all()]
        if not ratings:
            return None
        return round(sum(ratings) / len(ratings), 1)


class RegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    email = serializers.EmailField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')
        read_only_fields = ('id',)

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
