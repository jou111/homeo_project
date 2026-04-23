from django import forms
from .models import Customer
import re
from django.core.exceptions import ValidationError
import hashlib

class RegistrationForm(forms.ModelForm):
    """نموذج تسجيل مستخدم جديد"""
    password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Password'}), label="كلمة المرور")
    confirm_password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Confirm Password'}), label="تأكيد كلمة المرور")
    
    class Meta:
        model = Customer
        fields = ['first_name', 'last_name', 'email', 'phone', 'password', 'confirm_password']
        widgets = {
            'first_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'First Name'}),
            'last_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Last Name'}),
            'email': forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'Email'}),
            'phone': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Phone Number'}),
        }
    
    def clean_email(self):
        """التحقق من أن البريد الإلكتروني غير مستخدم من قبل"""
        email = self.cleaned_data.get('email')
        if Customer.objects.filter(email=email).exists():
            raise ValidationError("هذا البريد الإلكتروني مستخدم بالفعل. الرجاء استخدام بريد إلكتروني آخر.")
        return email
    
    def clean_phone(self):
        """التحقق من صحة رقم الهاتف"""
        phone = self.cleaned_data.get('phone')
        if phone and not re.match(r'^\+?[0-9]{10,15}$', phone):
            raise ValidationError("الرجاء إدخال رقم هاتف صحيح")
        return phone
    
    def clean(self):
        """التحقق من تطابق كلمتي المرور"""
        cleaned_data = super().clean()
        password = cleaned_data.get('password')
        confirm_password = cleaned_data.get('confirm_password')
        
        if password and confirm_password and password != confirm_password:
            self.add_error('confirm_password', "كلمتا المرور غير متطابقتين")
        
        return cleaned_data
    
    def save(self, commit=True):
        """حفظ المستخدم مع تشفير كلمة المرور"""
        customer = super().save(commit=False)
        # تشفير كلمة المرور باستخدام SHA-256
        password = self.cleaned_data.get('password')
        customer.password = hashlib.sha256(password.encode()).hexdigest()
        
        if commit:
            customer.save()
        return customer

class LoginForm(forms.Form):
    """نموذج تسجيل الدخول"""
    email = forms.EmailField(widget=forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'Email'}), label="البريد الإلكتروني")
    password = forms.CharField(widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Password'}), label="كلمة المرور")
    
    def clean(self):
        """التحقق من صحة بيانات تسجيل الدخول"""
        cleaned_data = super().clean()
        email = cleaned_data.get('email')
        password = cleaned_data.get('password')
        
        if email and password:
            # تشفير كلمة المرور للمقارنة
            hashed_password = hashlib.sha256(password.encode()).hexdigest()
            
            try:
                customer = Customer.objects.get(email=email)
                if customer.password != hashed_password:
                    self.add_error('password', "كلمة المرور غير صحيحة")
                elif not customer.is_active:
                    self.add_error('email', "هذا الحساب غير نشط")
            except Customer.DoesNotExist:
                self.add_error('email', "لا يوجد حساب مسجل بهذا البريد الإلكتروني")
        
        return cleaned_data 