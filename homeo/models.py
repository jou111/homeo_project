from django.db import models

# Create your models here.

class Category(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        verbose_name_plural = "Categories"

class Size(models.Model):
    """Size model for products"""
    name = models.CharField(max_length=20, verbose_name="Size")
    
    def __str__(self):
        return self.name
    
    class Meta:
        verbose_name = "Size"
        verbose_name_plural = "Sizes"
        ordering = ['id']

class Color(models.Model):
    """Color model for products"""
    name = models.CharField(max_length=50, verbose_name="Color Name")
    code = models.CharField(max_length=20, verbose_name="Color Code", help_text="مثال: #FF0000")

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Color"
        verbose_name_plural = "Colors"

class Product(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    featured = models.BooleanField(default=False, help_text="إذا تم تفعيل هذا الخيار، سيظهر المنتج في قسم Best Sellers")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return self.name
    
    @property
    def is_available(self):
        return self.variants.filter(inventory__gt=0).exists()

class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    size = models.ForeignKey(Size, on_delete=models.CASCADE)
    color = models.ForeignKey(Color, on_delete=models.CASCADE)
    inventory = models.PositiveIntegerField(default=0, verbose_name="Inventory")

    class Meta:
        unique_together = ('product', 'size', 'color')
        verbose_name = "Product Variant"
        verbose_name_plural = "Product Variants"

    def __str__(self):
        return f"{self.product.name} - {self.size.name} - {self.color.name}"

    @property
    def is_sold_out(self):
        return self.inventory == 0

class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='additional_images')
    image = models.ImageField(upload_to='products/')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"صورة إضافية لـ {self.product.name}"

class Customer(models.Model):
    """Customer model for registered users"""
    first_name = models.CharField(max_length=100, verbose_name="First Name")
    last_name = models.CharField(max_length=100, verbose_name="Last Name")
    email = models.EmailField(unique=True, verbose_name="Email")
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Phone")
    address = models.TextField(blank=True, null=True, verbose_name="Address")
    city = models.CharField(max_length=100, blank=True, null=True, verbose_name="City")
    district = models.CharField(max_length=100, blank=True, null=True, verbose_name="District")
    password = models.CharField(max_length=128, verbose_name="Password")
    is_active = models.BooleanField(default=True, verbose_name="Active")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Registration Date")
    last_login = models.DateTimeField(blank=True, null=True, verbose_name="Last Login")
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"
    
    class Meta:
        verbose_name = "Customer"
        verbose_name_plural = "Customers"
        ordering = ['-created_at']

class Order(models.Model):
    """Order model"""
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='orders', verbose_name="Customer", null=True, blank=True)
    order_number = models.CharField(max_length=20, unique=True, verbose_name="Order Number")
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Total Amount")
    
    # Guest customer data
    guest_first_name = models.CharField(max_length=100, verbose_name="First Name (Guest)", blank=True, null=True)
    guest_last_name = models.CharField(max_length=100, verbose_name="Last Name (Guest)", blank=True, null=True)
    guest_email = models.EmailField(verbose_name="Email (Guest)", blank=True, null=True)
    
    shipping_address = models.TextField(verbose_name="Shipping Address")
    shipping_city = models.CharField(max_length=100, verbose_name="Shipping City")
    shipping_district = models.CharField(max_length=100, verbose_name="Shipping District")
    phone = models.CharField(max_length=20, verbose_name="Phone Number")
    notes = models.TextField(blank=True, null=True, verbose_name="Notes")
    status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ], default='pending', verbose_name="Order Status")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Order Date")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Update Date")
    
    def __str__(self):
        if self.customer:
            return f"Order {self.order_number} - {self.customer.first_name} {self.customer.last_name}"
        else:
            return f"Order {self.order_number} - {self.guest_first_name} {self.guest_last_name} (Guest)"
    
    def save(self, *args, **kwargs):
        if not self.order_number:
            import random
            import string
            while True:
                code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=7))
                if not Order.objects.filter(order_number=code).exists():
                    self.order_number = code
                    break
        super().save(*args, **kwargs)
    
    class Meta:
        verbose_name = "Order"
        verbose_name_plural = "Orders"
        ordering = ['-created_at']

class OrderItem(models.Model):
    """Order Item model"""
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items', verbose_name="Order")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name="Product")
    quantity = models.IntegerField(verbose_name="Quantity")
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Price")
    size = models.CharField(max_length=20, verbose_name="Size")
    color = models.CharField(max_length=50, verbose_name="Color")
    
    def __str__(self):
        return f"{self.product.name} - {self.quantity} items"
    
    class Meta:
        verbose_name = "Order Item"
        verbose_name_plural = "Order Items"

class ContactMessage(models.Model):
    """Contact Message model"""
    name = models.CharField(max_length=100, verbose_name="Name")
    email = models.EmailField(verbose_name="Email")
    subject = models.CharField(max_length=200, verbose_name="Subject")
    message = models.TextField(verbose_name="Message")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Submission Date")
    is_read = models.BooleanField(default=False, verbose_name="Read")
    
    def __str__(self):
        return f"{self.subject} - {self.name}"
    
    class Meta:
        verbose_name = "Contact Message"
        verbose_name_plural = "Contact Messages"
        ordering = ["-created_at"]

class ReturnRequest(models.Model):
    """Return Request model"""
    order_number = models.CharField(max_length=20, verbose_name="Order Number")
    order_date = models.DateField(verbose_name="Order Date")
    reason_choices = [
        ("wrong-size", "Wrong Size"),
        ("wrong-item", "Wrong Item"),
        ("damaged", "Damaged/Defective"),
        ("not-as-described", "Not As Described"),
        ("changed-mind", "Changed Mind"),
        ("other", "Other"),
    ]
    reason = models.CharField(max_length=50, choices=reason_choices, verbose_name="Return Reason")
    details = models.TextField(blank=True, null=True, verbose_name="Additional Details")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Request Date")
    status_choices = [
        ("pending", "Pending Review"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
        ("completed", "Completed"),
    ]
    status = models.CharField(max_length=20, choices=status_choices, default="pending", verbose_name="Request Status")
    
    def __str__(self):
        return f"Return Request for Order {self.order_number}"
    
    class Meta:
        verbose_name = "Return Request"
        verbose_name_plural = "Return Requests"
        ordering = ["-created_at"]
