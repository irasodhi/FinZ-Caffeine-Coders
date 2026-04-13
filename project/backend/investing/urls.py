from django.urls import path
from .views import get_prices, get_news, analyze_portfolio

urlpatterns = [
    path('prices/', get_prices),
    path('news/', get_news),
    path('analyze/', analyze_portfolio),
]
