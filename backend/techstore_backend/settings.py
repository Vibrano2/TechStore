"""
Django settings for TechStore Germany Backend.

Configured for:
- Local development (SQLite default)
- cPanel / Production deployment (MySQL/PostgreSQL via environment variables, Passenger WSGI support)
- German e-commerce market requirements (EUR currency, German locale, StVZO/eKFV compliance)
"""

import os
import sys
from pathlib import Path

# Enforce UTF-8 for standard output/error across cPanel Passenger environments
if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    try:
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

BASE_DIR = Path(__file__).resolve().parent.parent

try:
    from dotenv import load_dotenv
    load_dotenv(BASE_DIR / '.env')
except ImportError:
    pass

# Fail closed: DEBUG is off unless explicitly enabled, and production
# requires a real secret key from the environment (C2).
DEBUG = os.environ.get('DJANGO_DEBUG', 'False').lower() in ('true', '1', 'yes')

SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', '')
if not SECRET_KEY:
    if DEBUG:
        # Local development only; never usable in production because
        # DEBUG must be explicitly turned on to reach this branch.
        SECRET_KEY = 'dev-only-insecure-key-not-for-production'
    else:
        from django.core.exceptions import ImproperlyConfigured
        raise ImproperlyConfigured(
            'DJANGO_SECRET_KEY must be set in the environment when DEBUG is off.'
        )

ALLOWED_HOSTS = [
    h.strip() for h in os.environ.get(
        'DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1'
    ).split(',') if h.strip()
]

# Optional one-time admin bootstrap, environment only. No defaults:
# when unset, admin login only accepts existing staff accounts (C1).
ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', '')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', '')



INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    'rest_framework',
    'corsheaders',

    'apps.catalogue.apps.CatalogueConfig',
    'apps.orders.apps.OrdersConfig',
    'apps.compliance.apps.ComplianceConfig',
    'apps.authentication.apps.AuthenticationConfig',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'techstore_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'techstore_backend.wsgi.application'


DB_ENGINE = os.environ.get('DB_ENGINE', 'sqlite')

if DB_ENGINE == 'mysql':
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': os.environ.get('DB_NAME', 'techstore_db'),
            'USER': os.environ.get('DB_USER', 'techstore_user'),
            'PASSWORD': os.environ.get('DB_PASSWORD', ''),
            'HOST': os.environ.get('DB_HOST', 'localhost'),
            'PORT': os.environ.get('DB_PORT', '3306'),
            'OPTIONS': {
                'charset': 'utf8mb4',
            },
        }
    }
elif DB_ENGINE == 'postgresql' or DB_ENGINE == 'postgres':
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('DB_NAME', 'techstore_db'),
            'USER': os.environ.get('DB_USER', 'techstore_user'),
            'PASSWORD': os.environ.get('DB_PASSWORD', ''),
            'HOST': os.environ.get('DB_HOST', 'localhost'),
            'PORT': os.environ.get('DB_PORT', '5432'),
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }


AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


LANGUAGE_CODE = 'de-de'
TIME_ZONE = 'Europe/Berlin'
USE_I18N = True
USE_TZ = True
DEFAULT_CHARSET = 'utf-8'
FILE_CHARSET = 'utf-8'


STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'


DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'apps.authentication.authentication.TechStoreTokenAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 24,
    'DATETIME_FORMAT': '%Y-%m-%dT%H:%M:%SZ',
    'DEFAULT_THROTTLE_RATES': {
        'admin_login': '10/hour',
        'otp_send': '10/hour',
        'otp_verify': '30/hour',
        'checkout': '60/hour',
    },
}

RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
RESEND_FROM_EMAIL = os.environ.get('RESEND_FROM_EMAIL', 'TechnikWelt <info@technikwelt.shop>')
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://127.0.0.1:5174')

# Company legal identity + bank details: environment only, no hardcoded
# defaults. Empty until the owner supplies the verified legal entity and
# business account (Gate 0, C8).
COMPANY_NAME = os.environ.get('COMPANY_NAME', '')
COMPANY_STREET = os.environ.get('COMPANY_STREET', '')
COMPANY_CITY = os.environ.get('COMPANY_CITY', '')
COMPANY_COUNTRY = os.environ.get('COMPANY_COUNTRY', '')
COMPANY_REGISTER = os.environ.get('COMPANY_REGISTER', '')
COMPANY_VAT_ID = os.environ.get('COMPANY_VAT_ID', '')
COMPANY_MANAGING_DIRECTOR = os.environ.get('COMPANY_MANAGING_DIRECTOR', '')
COMPANY_SUPPORT_EMAIL = os.environ.get('COMPANY_SUPPORT_EMAIL', '')
COMPANY_PHONE = os.environ.get('COMPANY_PHONE', '')
COMPANY_BANK_BENEFICIARY = os.environ.get('COMPANY_BANK_BENEFICIARY', '')
COMPANY_BANK_IBAN = os.environ.get('COMPANY_BANK_IBAN', '')
COMPANY_BANK_BIC = os.environ.get('COMPANY_BANK_BIC', '')

STRIPE_SECRET_KEY = os.environ.get('STRIPE_SECRET_KEY', '').strip()
STRIPE_PUBLISHABLE_KEY = os.environ.get('STRIPE_PUBLISHABLE_KEY', '').strip()
STRIPE_WEBHOOK_SECRET = os.environ.get('STRIPE_WEBHOOK_SECRET', '').strip()
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://127.0.0.1:5173').rstrip('/')


EMAIL_BACKEND = os.environ.get(
    'EMAIL_BACKEND',
    'django.core.mail.backends.smtp.EmailBackend'
)
EMAIL_HOST = os.environ.get('EMAIL_HOST', '')  # cPanel SMTP, env only
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', 465))
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '').strip()
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '').strip()
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'False').lower() in ('true', '1', 'yes')
EMAIL_USE_SSL = os.environ.get('EMAIL_USE_SSL', 'True').lower() in ('true', '1', 'yes')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', '')
SERVER_EMAIL = DEFAULT_FROM_EMAIL

# RFC 2821 compliant FQDN for HELO/EHLO handshake (prevents '550 Access denied - Invalid HELO name')
try:
    from django.core.mail.backends import smtp as django_smtp
    django_smtp.DNS_NAME._fqdn = 'technikwelt.shop'
except Exception:
    pass


CORS_ALLOW_ALL_ORIGINS = DEBUG
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://technikwelt.shop',
    'https://www.technikwelt.shop',
]

CSRF_TRUSTED_ORIGINS = [
    'https://technikwelt.shop',
    'https://www.technikwelt.shop',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]

# --- Feature stack (2026-12-25) ---
# Shipping single source of truth (feature 4); storefront reads these
# via /store-config/ so UI claims match checkout charges.
FREE_SHIPPING_THRESHOLD = os.environ.get('FREE_SHIPPING_THRESHOLD', '50.00')
STANDARD_SHIPPING_PRICE = os.environ.get('STANDARD_SHIPPING_PRICE', '4.90')
EXPRESS_SHIPPING_PRICE = os.environ.get('EXPRESS_SHIPPING_PRICE', '9.99')
# Stripe payment methods (feature 3): env-gated; a method only reaches
# Checkout when listed here AND enabled in the Stripe dashboard.
STRIPE_PAYMENT_METHODS = [
    m.strip() for m in os.environ.get('STRIPE_PAYMENT_METHODS', 'card').split(',') if m.strip()
]
# Admin MFA enforcement (feature 7): when true, staff without TOTP get
# an enrollment-only token at login.
ADMIN_MFA_REQUIRED = os.environ.get('ADMIN_MFA_REQUIRED', 'False').lower() in ('true', '1', 'yes')
# Carrier label APIs (feature 9): fail closed without credentials.
DHL_API_KEY = os.environ.get('DHL_API_KEY', '')
DHL_ACCOUNT_NUMBER = os.environ.get('DHL_ACCOUNT_NUMBER', '')
DPD_API_KEY = os.environ.get('DPD_API_KEY', '')
DPD_ACCOUNT_NUMBER = os.environ.get('DPD_ACCOUNT_NUMBER', '')
# httpOnly cookie session transport (feature 11/H7).
SESSION_COOKIE_NAME = 'techstore_session'
ADMIN_COOKIE_NAME = 'techstore_admin_session'
COOKIE_SECURE = os.environ.get('COOKIE_SECURE', 'False' if DEBUG else 'True').lower() in ('true', '1', 'yes')
SESSION_COOKIE_SECURE = COOKIE_SECURE
CSRF_COOKIE_SECURE = COOKIE_SECURE
SESSION_COOKIE_SAMESITE = 'Lax'
CSRF_COOKIE_SAMESITE = 'Lax'
CORS_ALLOW_CREDENTIALS = True

# SMS OTP (item 13): KYA SMS only (owner choice), env-configured.
KYA_API_KEY = os.environ.get('KYA_API_KEY', '')
KYA_SENDER_ID = os.environ.get('KYA_SENDER_ID', '')
REST_FRAMEWORK['DEFAULT_THROTTLE_RATES'].update({'sms_send': '10/hour', 'sms_verify': '30/hour'})
# Promo email (item 14): cPanel SMTP only (owner choice), env-configured.
CAMPAIGN_MAX_PER_RUN = int(os.environ.get('CAMPAIGN_MAX_PER_RUN', '200'))
NEWSLETTER_WEBHOOK_SECRET = os.environ.get('NEWSLETTER_WEBHOOK_SECRET', '')
