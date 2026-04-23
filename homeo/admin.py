from django.contrib import admin
from .models import Category, Product, ProductImage, Customer, Size, Color, ProductVariant, Order, OrderItem, ContactMessage, ReturnRequest
from django.utils.html import format_html
from django.db import models
from django.forms import CheckboxSelectMultiple

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    readonly_fields = ('status',)
    fields = ('size', 'color', 'inventory', 'status')

    def status(self, obj):
        if obj.is_sold_out:
            return format_html('<span style="color:red;">Sold Out</span>')
        return format_html('<span style="color:green;">In Stock</span>')
    status.short_description = 'Status'

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'quantity', 'price', 'size', 'color']
    can_delete = False
    
    def has_add_permission(self, request, obj=None):
        return False

class CustomerOrderInline(admin.TabularInline):
    model = Order
    extra = 0
    readonly_fields = ['order_number', 'total_amount', 'status', 'created_at']
    can_delete = False
    fields = ['order_number', 'total_amount', 'status', 'created_at', 'shipping_city']
    
    def has_add_permission(self, request, obj=None):
        return False

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name',)

@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ('name',)
    search_fields = ('name',)

@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ('name', 'code')
    search_fields = ('name', 'code')

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'category', 'is_available', 'featured')
    list_filter = ('featured', 'category')
    search_fields = ('name', 'description')
    list_editable = ('price', 'featured')
    inlines = [ProductVariantInline, ProductImageInline]
    readonly_fields = ('is_available',)
    
    fieldsets = (
        ('معلومات أساسية', {
            'fields': ('name', 'description', 'category')
        }),
        ('معلومات السعر', {
            'fields': ('price', 'discount_price')
        }),
        ('خيارات العرض', {
            'fields': ('image', 'featured', 'is_available')
        }),
    )

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'email', 'phone', 'city', 'get_orders_count', 'is_active', 'created_at']
    list_filter = ['is_active', 'city', 'created_at']
    search_fields = ['first_name', 'last_name', 'email', 'phone', 'address', 'city', 'district']
    readonly_fields = ['created_at', 'last_login', 'get_full_customer_info']
    ordering = ['-created_at']
    inlines = [CustomerOrderInline]
    
    fieldsets = (
        ('معلومات العميل الأساسية', {
            'fields': ('get_full_customer_info', 'first_name', 'last_name', 'email', 'phone')
        }),
        ('معلومات العنوان', {
            'fields': ('address', 'city', 'district')
        }),
        ('معلومات الحساب', {
            'fields': ('password', 'is_active', 'created_at', 'last_login')
        }),
    )
    
    def get_orders_count(self, obj):
        """عرض عدد الطلبات للعميل"""
        count = obj.orders.count()
        if count > 0:
            return format_html('<span style="color: #28a745; font-weight: bold;">{}</span>', count)
        else:
            return format_html('<span style="color: #6c757d;">0</span>')
    get_orders_count.short_description = "عدد الطلبات"
    
    def get_full_customer_info(self, obj):
        """عرض معلومات العميل الكاملة"""
        return format_html(
            '<div style="background: #e8f5e8; padding: 15px; border-radius: 8px; border-left: 5px solid #28a745;">'
            '<h4 style="margin: 0 0 10px 0; color: #155724;">👤 معلومات العميل الكاملة</h4>'
            '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">'
            '<div><strong>الاسم الكامل:</strong> {} {}</div>'
            '<div><strong>البريد الإلكتروني:</strong> {}</div>'
            '<div><strong>رقم الهاتف:</strong> {}</div>'
            '<div><strong>العنوان:</strong> {}</div>'
            '<div><strong>المدينة:</strong> {}</div>'
            '<div><strong>المنطقة:</strong> {}</div>'
            '<div><strong>تاريخ التسجيل:</strong> {}</div>'
            '<div><strong>آخر تسجيل دخول:</strong> {}</div>'
            '<div><strong>الحالة:</strong> <span style="color: {};">{}</span></div>'
            '<div><strong>عدد الطلبات:</strong> {}</div>'
            '</div>'
            '</div>',
            obj.first_name,
            obj.last_name,
            obj.email,
            obj.phone or "غير محدد",
            obj.address or "غير محدد",
            obj.city or "غير محدد",
            obj.district or "غير محدد",
            obj.created_at.strftime("%Y-%m-%d %H:%M") if obj.created_at else "غير محدد",
            obj.last_login.strftime("%Y-%m-%d %H:%M") if obj.last_login else "غير محدد",
            "#28a745" if obj.is_active else "#dc3545",
            "نشط" if obj.is_active else "غير نشط",
            obj.orders.count()
        )
    get_full_customer_info.short_description = "معلومات العميل الكاملة"

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'get_customer_full_info', 'get_shipping_info', 'total_amount', 'status', 'created_at']
    list_filter = ['status', 'created_at', 'shipping_city']
    search_fields = ['order_number', 'customer__first_name', 'customer__last_name', 'customer__email', 'customer__phone', 'guest_first_name', 'guest_last_name', 'guest_email', 'phone', 'shipping_address']
    readonly_fields = ['order_number', 'created_at', 'updated_at', 'get_full_shipping_address', 'get_customer_complete_info']
    ordering = ['-created_at']
    inlines = [OrderItemInline]
    
    fieldsets = (
        ('معلومات الطلب', {
            'fields': ('order_number', 'total_amount', 'status', 'created_at', 'updated_at')
        }),
        ('معلومات العميل الكاملة', {
            'fields': ('get_customer_complete_info', 'customer', 'guest_first_name', 'guest_last_name', 'guest_email'),
            'description': 'جميع معلومات العميل (مسجل أو ضيف)'
        }),
        ('معلومات الشحن', {
            'fields': ('get_full_shipping_address', 'shipping_address', 'shipping_city', 'shipping_district', 'phone'),
            'description': 'عنوان التوصيل وبيانات الاتصال'
        }),
    )
    
    def get_customer_full_info(self, obj):
        """عرض معلومات العميل الكاملة في قائمة الطلبات"""
        if obj.customer:
            # عميل مسجل
            return format_html(
                '<div style="font-size: 12px;">'
                '<strong>👤</strong> {} {}<br>'
                '<strong>📧</strong> {}<br>'
                '<strong>📞</strong> {}'
                '</div>',
                obj.customer.first_name,
                obj.customer.last_name,
                obj.customer.email,
                obj.customer.phone or obj.phone
            )
        else:
            # عميل ضيف
            return format_html(
                '<div style="font-size: 12px;">'
                '<strong>👤</strong> {} {} (ضيف)<br>'
                '<strong>📧</strong> {}<br>'
                '<strong>📞</strong> {}'
                '</div>',
                obj.guest_first_name,
                obj.guest_last_name,
                obj.guest_email,
                obj.phone
            )
    get_customer_full_info.short_description = "معلومات العميل"
    
    def get_customer_complete_info(self, obj):
        """عرض معلومات العميل الكاملة في صفحة التفاصيل"""
        if obj.customer:
            # عميل مسجل
            return format_html(
                '<div style="background: #e8f5e8; padding: 15px; border-radius: 8px; border-left: 5px solid #28a745;">'
                '<h4 style="margin: 0 0 10px 0; color: #155724;">👤 عميل مسجل</h4>'
                '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">'
                '<div><strong>الاسم الأول:</strong> {}</div>'
                '<div><strong>الاسم الأخير:</strong> {}</div>'
                '<div><strong>البريد الإلكتروني:</strong> {}</div>'
                '<div><strong>رقم الهاتف:</strong> {}</div>'
                '<div><strong>العنوان:</strong> {}</div>'
                '<div><strong>المدينة:</strong> {}</div>'
                '<div><strong>المنطقة:</strong> {}</div>'
                '<div><strong>تاريخ التسجيل:</strong> {}</div>'
                '<div><strong>آخر تسجيل دخول:</strong> {}</div>'
                '<div><strong>الحالة:</strong> <span style="color: {};">{}</span></div>'
                '</div>'
                '</div>',
                obj.customer.first_name,
                obj.customer.last_name,
                obj.customer.email,
                obj.customer.phone or "غير محدد",
                obj.customer.address or "غير محدد",
                obj.customer.city or "غير محدد",
                obj.customer.district or "غير محدد",
                obj.customer.created_at.strftime("%Y-%m-%d %H:%M") if obj.customer.created_at else "غير محدد",
                obj.customer.last_login.strftime("%Y-%m-%d %H:%M") if obj.customer.last_login else "غير محدد",
                "#28a745" if obj.customer.is_active else "#dc3545",
                "نشط" if obj.customer.is_active else "غير نشط"
            )
        else:
            # عميل ضيف
            return format_html(
                '<div style="background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 5px solid #ffc107;">'
                '<h4 style="margin: 0 0 10px 0; color: #856404;">👤 عميل ضيف</h4>'
                '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">'
                '<div><strong>الاسم الأول:</strong> {}</div>'
                '<div><strong>الاسم الأخير:</strong> {}</div>'
                '<div><strong>البريد الإلكتروني:</strong> {}</div>'
                '<div><strong>رقم الهاتف:</strong> {}</div>'
                '<div><strong>العنوان:</strong> {}</div>'
                '<div><strong>المدينة:</strong> {}</div>'
                '<div><strong>المنطقة:</strong> {}</div>'
                '</div>'
                '<div style="margin-top: 10px; padding: 10px; background: #f8f9fa; border-radius: 5px;">'
                '<strong>ملاحظة:</strong> هذا عميل ضيف - لم يسجل حساب في الموقع'
                '</div>'
                '</div>',
                obj.guest_first_name or "غير محدد",
                obj.guest_last_name or "غير محدد",
                obj.guest_email or "غير محدد",
                obj.phone,
                obj.shipping_address,
                obj.shipping_city,
                obj.shipping_district
            )
    get_customer_complete_info.short_description = "معلومات العميل الكاملة"
    
    def get_shipping_info(self, obj):
        """عرض معلومات الشحن المختصرة"""
        return format_html(
            '<div style="font-size: 12px;">'
            '<strong>📍</strong> {}<br>'
            '<strong>📞</strong> {}'
            '</div>',
            f"{obj.shipping_city}, {obj.shipping_district}",
            obj.phone
        )
    get_shipping_info.short_description = "معلومات الشحن"
    
    def get_full_shipping_address(self, obj):
        """عرض العنوان الكامل للشحن"""
        if obj.shipping_address:
            return format_html(
                '<div style="background: #f8f9fa; padding: 10px; border-radius: 5px; border-left: 4px solid #007bff;">'
                '<strong>📍 العنوان الكامل:</strong><br>'
                '{}<br>'
                '<strong>🏙️ المدينة:</strong> {}<br>'
                '<strong>🏘️ المنطقة:</strong> {}<br>'
                '<strong>📞 الهاتف:</strong> {}'
                '</div>',
                obj.shipping_address,
                obj.shipping_city,
                obj.shipping_district,
                obj.phone
            )
        return "لا يوجد عنوان شحن"
    get_full_shipping_address.short_description = "العنوان الكامل"
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('customer')

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'product', 'quantity', 'price', 'size', 'color']
    list_filter = ['size', 'color']
    search_fields = ['order__order_number', 'product__name']
    ordering = ['-order__created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('order', 'product')

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "subject", "created_at", "is_read"]
    list_filter = ["is_read", "created_at"]
    search_fields = ["name", "email", "subject", "message"]
    readonly_fields = ["name", "email", "subject", "message", "created_at"]
    actions = ["mark_as_read", "mark_as_unread"]
    
    def mark_as_read(self, request, queryset):
        queryset.update(is_read=True)
    mark_as_read.short_description = "تحديد الرسائل المحددة كمقروءة"
    
    def mark_as_unread(self, request, queryset):
        queryset.update(is_read=False)
    mark_as_unread.short_description = "تحديد الرسائل المحددة كغير مقروءة"

@admin.register(ReturnRequest)
class ReturnRequestAdmin(admin.ModelAdmin):
    list_display = ["order_number", "order_date", "reason", "created_at", "status"]
    list_filter = ["status", "reason", "created_at"]
    search_fields = ["order_number", "details"]
    readonly_fields = ["order_number", "order_date", "reason", "details", "created_at"]
    list_editable = ["status"]
    
    fieldsets = (
        ("معلومات الطلب", {
            "fields": ("order_number", "order_date")
        }),
        ("معلومات الإرجاع", {
            "fields": ("reason", "details", "created_at")
        }),
        ("حالة الطلب", {
            "fields": ("status",)
        }),
    )

admin.site.site_header = "HOMEO"
admin.site.site_header = "HOMEO"

