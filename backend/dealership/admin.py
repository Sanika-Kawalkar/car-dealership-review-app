from django.contrib import admin
from .models import Dealer, Review


@admin.register(Dealer)
class DealerAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'state', 'phone')
    search_fields = ('name', 'city', 'state')
    list_filter = ('state',)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('dealer', 'reviewer_name', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('dealer__name', 'reviewer_name', 'review_text')
