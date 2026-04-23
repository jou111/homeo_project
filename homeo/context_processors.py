from django.conf import settings
from .models import Category

def image_paths(request):
    """
    توفير مسارات الصور للقوالب
    """
    return {
        'STATIC_URL': settings.STATIC_URL,
        'MEDIA_URL': settings.MEDIA_URL,
    }

def categories_processor(request):
    """توفير قائمة الفئات لجميع القوالب"""
    return {
        'categories': Category.objects.all()
    } 