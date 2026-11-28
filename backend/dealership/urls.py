from django.urls import path

from . import views

urlpatterns = [
    path('dealers/', views.DealerListView.as_view(), name='dealer-list'),
    path('dealers/<int:pk>/', views.DealerDetailView.as_view(), name='dealer-detail'),
    path('reviews/', views.ReviewListCreateView.as_view(), name='review-list'),
    path('reviews/sentiment/', views.SentimentView.as_view(), name='review-sentiment'),
    path('auth/csrf/', views.csrf_cookie, name='auth-csrf'),
    path('auth/me/', views.current_user, name='auth-current-user'),
    path('auth/register/', views.register, name='auth-register'),
    path('auth/login/', views.login_view, name='auth-login'),
    path('auth/logout/', views.logout_view, name='auth-logout'),
]
