from .models import Product, Category, Customer, Order, OrderItem, ContactMessage, ReturnRequest, ProductVariant, Size, Color
from .forms import RegistrationForm, LoginForm
from django.contrib import messages
import datetime
import hashlib
from django.http import JsonResponse
from django.shortcuts import render, redirect
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
import json
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.conf import settings
from decimal import Decimal
from django.db import models


# Create your views here.

def home(request):
    featured_products = Product.objects.filter(featured=True).annotate(
        total_inventory=models.Sum('variants__inventory')
    ).filter(total_inventory__gt=0)[:6]
    categories = Category.objects.all()[:6]
    context = {
        'featured_products': featured_products,
        'categories': categories,
    }
    return render(request, 'index.html', context)

def about(request):
    return render(request, 'about.html')

def contact(request):
    if request.method == 'POST':
        name = request.POST.get('name')
        email = request.POST.get('email')
        subject = request.POST.get('subject')
        message = request.POST.get('message')
        
        # حفظ رسالة الاتصال في قاعدة البيانات
        ContactMessage.objects.create(
            name=name,
            email=email,
            subject=subject,
            message=message
        )
        
        messages.success(request, "تم إرسال رسالتك بنجاح. سنتواصل معك قريبًا.")
        return redirect('contact')
    
    return render(request, 'contact.html')

def return_policy(request):
    if request.method == 'POST':
        order_number = request.POST.get('order_number')
        order_date = request.POST.get('order_date')
        reason = request.POST.get('reason')
        details = request.POST.get('details')
        
        # طباعة القيم للتصحيح
        print(f"Order Number: {order_number}")
        print(f"Order Date: {order_date}")
        print(f"Reason: {reason}")
        print(f"Details: {details}")
        print(f"All POST data: {request.POST}")
        
        # التحقق من وجود البيانات قبل الإنشاء
        if order_number and order_date and reason:
            # حفظ طلب الإرجاع في قاعدة البيانات
            ReturnRequest.objects.create(
                order_number=order_number,
                order_date=order_date,
                reason=reason,
                details=details
            )
            
            messages.success(request, "تم تقديم طلب الإرجاع بنجاح. سيتواصل فريقنا معك خلال 24 ساعة.")
        else:
            messages.error(request, "حدث خطأ في تقديم طلب الإرجاع. يرجى التحقق من البيانات المدخلة.")
        
        return redirect('return_policy')
    
    return render(request, 'return-policy.html')

def products(request):
    products = Product.objects.annotate(
        total_inventory=models.Sum('variants__inventory')
    )  # Remove .filter(total_inventory__gt=0) to show all products
    categories = Category.objects.all()
    category_id = request.GET.get('category')
    sort_by = request.GET.get('sort', 'default')
    
    if category_id:
        products = products.filter(category_id=category_id)

    if sort_by == 'price-low':
        products = products.order_by('price')
    elif sort_by == 'price-high':
        products = products.order_by('-price')
    elif sort_by == 'name-asc':
        products = products.order_by('name')
    elif sort_by == 'name-desc':
        products = products.order_by('-name')
    
    context = {
        'products': products,
        'categories': categories,
        'selected_category': int(category_id) if category_id else None,
        'selected_sort': sort_by,
    }
    return render(request, 'products.html', context)

def product_details(request, id):
    product = get_object_or_404(Product, id=id)
    
    related_products = Product.objects.annotate(
        total_inventory=models.Sum('variants__inventory')
    ).filter(
        category=product.category, 
        total_inventory__gt=0
    ).exclude(id=id)[:4]
    
    # الحصول على الصور الإضافية للمنتج
    additional_images = product.additional_images.all()
    
    # الحصول على جميع متغيرات المنتج
    variants = product.variants.all().order_by('size__id', 'color__id')
    
    # حساب إجمالي المخزون للمنتج
    total_inventory = variants.aggregate(total=models.Sum('inventory'))['total'] or 0

    # استخراج الألوان والأحجام المتاحة بشكل فريد من جميع المتغيرات
    available_colors = sorted(list(set(v.color for v in variants)), key=lambda c: c.id)
    available_sizes = sorted(list(set(v.size for v in variants)), key=lambda s: s.id)
    
    # إنشاء خريطة للمخزون لجميع المتغيرات
    inventory_map = {f"{v.size_id}_{v.color_id}": v.inventory for v in variants}
    
    context = {
        'product': product,
        'total_inventory': total_inventory,
        'related_products': related_products,
        'additional_images': additional_images,
        'available_colors': available_colors,
        'available_sizes': available_sizes,
        'variants': variants,
        'inventory_map': json.dumps(inventory_map)
    }
    return render(request, 'product-details.html', context)

def cart(request):
    return render(request, 'cart.html')

def login_view(request):
    """عرض صفحة تسجيل الدخول والتسجيل"""
    login_form = LoginForm()
    registration_form = RegistrationForm()
    
    if request.method == 'POST':
        if 'register' in request.POST:
            # معالجة نموذج التسجيل
            registration_form = RegistrationForm(request.POST)
            if registration_form.is_valid():
                customer = registration_form.save()
                # تخزين معرف المستخدم في الجلسة
                request.session['customer_id'] = customer.id
                request.session['customer_name'] = f"{customer.first_name} {customer.last_name}"
                messages.success(request, "تم التسجيل بنجاح!")
                return redirect('home')
        else:
            # معالجة نموذج تسجيل الدخول
            login_form = LoginForm(request.POST)
            if login_form.is_valid():
                email = login_form.cleaned_data['email']
                customer = Customer.objects.get(email=email)
                # تحديث وقت آخر تسجيل دخول
                customer.last_login = datetime.datetime.now()
                customer.save()
                # تخزين معرف المستخدم في الجلسة
                request.session['customer_id'] = customer.id
                request.session['customer_name'] = f"{customer.first_name} {customer.last_name}"
                messages.success(request, "تم تسجيل الدخول بنجاح!")
                return redirect('home')
    
    context = {
        'login_form': login_form,
        'registration_form': registration_form,
    }
    return render(request, 'login.html', context)

def logout_view(request):
    """تسجيل الخروج"""
    if 'customer_id' in request.session:
        del request.session['customer_id']
    if 'customer_name' in request.session:
        del request.session['customer_name']
    messages.success(request, "تم تسجيل الخروج بنجاح")
    return redirect('home')

def check_email(request):
    """التحقق من توفر البريد الإلكتروني"""
    email = request.GET.get('email', None)
    data = {
        'is_taken': Customer.objects.filter(email=email).exists()
    }
    return JsonResponse(data)

# حذف هذه الوظيفة لأنها مكررة
# def return_policy(request):
#     return render(request, 'return-policy.html')

@csrf_exempt
def create_order(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            
            customer_instance = None 
            if request.user.is_authenticated:
                try:
                    customer_instance = Customer.objects.get(email=request.user.email)
                except Customer.DoesNotExist:
                    pass
            
            # التحقق من توفر المخزون قبل إنشاء الطلب
            cart_items = data.get('cart', [])
            variants_to_update = []
            for item_data in cart_items:
                variant = get_object_or_404(
                    ProductVariant,
                    product_id=item_data['product_id'],
                    size_id=item_data['size_id'],
                    color_id=item_data['color_id']
                )
                
                if variant.inventory < item_data['quantity']:
                    return JsonResponse({
                        'success': False,
                        'error': f"Sorry, the product '{variant.product.name}' with size '{variant.size.name}' and color '{variant.color.name}' is out of stock."
                    }, status=400)
                
                variants_to_update.append({'variant': variant, 'quantity': item_data['quantity']})

            # Create the Order instance
            new_order = Order(
                customer=customer_instance,
                guest_first_name=data.get('firstName', ''),
                guest_last_name=data.get('lastName', ''),
                guest_email=data.get('email', ''),
                phone=data.get('phone', ''),
                shipping_address=data.get('address', ''),
                shipping_city=data.get('city', ''),
                shipping_district=data.get('district', ''),
                notes=data.get('notes', ''),
                total_amount=Decimal(data.get('totalAmount', 0))
            )
            new_order.save()
            
            # Create order items and update inventory
            for item in variants_to_update:
                variant = item['variant']
                quantity = item['quantity']
                
                OrderItem.objects.create(
                    order=new_order,
                    product=variant.product,
                    quantity=quantity,
                    price=Decimal(variant.product.discount_price or variant.product.price),
                    size=variant.size.name,
                    color=variant.color.name
                )
                
                # Update inventory
                variant.inventory -= quantity
                variant.save()
            
            email_sent_successfully = send_order_emails(new_order)
            
            return JsonResponse({
                'success': True, 
                'order_id': new_order.order_number,
                'message': 'Order created successfully!',
                'email_status': 'Sent' if email_sent_successfully else 'Failed'
            })
            
        except ProductVariant.DoesNotExist:
            return JsonResponse({'success': False, 'error': 'Selected product variant not found.'}, status=404)
        except Exception as e:
            # Log the exception for debugging
            print(f"Error creating order: {e}")
            return JsonResponse({'success': False, 'error': str(e)}, status=400)
    
    return JsonResponse({'success': False, 'error': 'Invalid request method'}, status=405)

def send_order_emails(order):
    """Sends confirmation email to customer and notification to admin."""
    
    # Common context for both emails
    items = [{
        'product_name': item.product.name,
        'quantity': item.quantity,
        'price': f"{item.price:.2f}",
        'size': item.size,
    } for item in order.items.all()]
    
    subtotal = sum(item.price * item.quantity for item in order.items.all())
    shipping = Decimal('80.00')  # Use Decimal for shipping for consistency
    total_price = subtotal + shipping

    context = {
        'order_id': order.order_number, # Use the generated order_number
        'first_name': order.guest_first_name,
        'last_name': order.guest_last_name,
        'email': order.guest_email,
        'phone': order.phone,
        'address': order.shipping_address,
        'city': order.shipping_city,
        'district': order.shipping_district,
        'notes': order.notes,
        'items': items,
        'subtotal': f"{subtotal:.2f}",
        'shipping': f"{shipping:.2f}",
        'total_price': f"{total_price:.2f}",
    }

    try:
        # Send email to customer
        customer_subject = f"Your HOMEO Order #{order.order_number} is Confirmed!"
        customer_html_message = render_to_string('emails/customer_order_confirmation.html', context)
        customer_plain_message = strip_tags(customer_html_message)
        send_mail(
            customer_subject,
            customer_plain_message,
            settings.DEFAULT_FROM_EMAIL,
            [order.guest_email],
            html_message=customer_html_message,
            fail_silently=False
        )

        # Send email to admin
        admin_subject = f"New Order Received #{order.order_number}"
        admin_html_message = render_to_string('emails/admin_order_notification.html', context)
        admin_plain_message = strip_tags(admin_html_message)
        send_mail(
            admin_subject,
            admin_plain_message,
            settings.DEFAULT_FROM_EMAIL,
            [settings.ADMIN_EMAIL],
            html_message=admin_html_message,
            fail_silently=False
        )
        return True
    except Exception as e:
        print("!!!!!!!!!!!!!!!!!!!!!! FAILED TO SEND EMAIL !!!!!!!!!!!!!!!!!!!!!!")
        print(f"Error for order {order.order_number}: {e}")
        return False
