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
# Persistent connections are opt-in (M11): Passenger workers are
# long-lived, but a stale MySQL connection past wait_timeout breaks
# requests; set DB_CONN_MAX_AGE (seconds) only with that in mind.
DB_CONN_MAX_AGE = int(os.environ.get('DB_CONN_MAX_AGE', '0'))

if DB_ENGINE == 'mysql':
    _mysql_options = {'charset': 'utf8mb4'}
    if os.environ.get('DB_SSL_CA'):
        _mysql_options['ssl'] = {'ca': os.environ['DB_SSL_CA']}
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.mysql',
            'NAME': os.environ.get('DB_NAME', 'techstore_db'),
            'USER': os.environ.get('DB_USER', 'techstore_user'),
            'PASSWORD': os.environ.get('DB_PASSWORD', ''),
            'HOST': os.environ.get('DB_HOST', 'localhost'),
            'PORT': os.environ.get('DB_PORT', '3306'),
            'CONN_MAX_AGE': DB_CONN_MAX_AGE,
            'OPTIONS': _mysql_options,
        }
    }
elif DB_ENGINE == 'postgresql' or DB_ENGINE == 'postgres':
    _pg_options = {}
    if os.environ.get('DB_SSL_MODE'):
        _pg_options['sslmode'] = os.environ['DB_SSL_MODE']
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('DB_NAME', 'techstore_db'),
            'USER': os.environ.get('DB_USER', 'techstore_user'),
            'PASSWORD': os.environ.get('DB_PASSWORD', ''),
            'HOST': os.environ.get('DB_HOST', 'localhost'),
            'PORT': os.environ.get('DB_PORT', '5432'),
            'CONN_MAX_AGE': DB_CONN_MAX_AGE,
            'OPTIONS': _pg_options,
        }
    }
else:
    # Honest default (M11): SQLite only because DB_ENGINE is unset.
    # Fine for local dev and the preview; production must set
    # DB_ENGINE=mysql/postgresql explicitly.
    if not DEBUG:
        import warnings
        warnings.warn(
            'DB_ENGINE unset: using SQLite. Set DB_ENGINE=mysql or '
            'postgresql for production.', RuntimeWarning, stacklevel=1)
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
        'review_create': '10/hour',
        'review_helpful': '30/hour',
    },
}

# Single definition (M11); email links are built from this.
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://127.0.0.1:5173').rstrip('/')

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


# cPanel SMTP only (owner choice): no Resend or other provider fallback.
EMAIL_BACKEND = os.environ.get(
    'EMAIL_BACKEND',
    'techstore_backend.email_backend.TechStoreSMTPBackend'
)
EMAIL_HOST = os.environ.get('EMAIL_HOST', '')  # cPanel SMTP, env only
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', 465))
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '').strip()
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '').strip()
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'False').lower() in ('true', '1', 'yes')
EMAIL_USE_SSL = os.environ.get('EMAIL_USE_SSL', 'True').lower() in ('true', '1', 'yes')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', '')
SERVER_EMAIL = DEFAULT_FROM_EMAIL
# HELO/EHLO hostname for cPanel Exim (M11); set to the shop FQDN on
# the server. Empty = local FQDN. Handled by TechStoreSMTPBackend,
# no monkeypatching of Django internals.
EMAIL_LOCAL_HOSTNAME = os.environ.get('EMAIL_LOCAL_HOSTNAME', '')


def _env_list(name):
    return [v.strip() for v in os.environ.get(name, '').split(',') if v.strip()]


# No plain-http production origins (M4); localhost http only in DEBUG.
# Override wholesale via CORS_ALLOWED_ORIGINS / CSRF_TRUSTED_ORIGINS env.
CORS_ALLOW_ALL_ORIGINS = DEBUG
CORS_ALLOWED_ORIGINS = _env_list('CORS_ALLOWED_ORIGINS') or (
    [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ] if DEBUG else []
) + [
    'https://technikwelt.shop',
    'https://www.technikwelt.shop',
]

# Frontend sends X-TechStore-Client on every API call (apiConfig.ts);
# without it in the allow-list, cross-origin local dev preflights fail.
from corsheaders.defaults import default_headers as _cors_default_headers
CORS_ALLOW_HEADERS = list(_cors_default_headers) + ['x-techstore-client']

CSRF_TRUSTED_ORIGINS = _env_list('CSRF_TRUSTED_ORIGINS') or (
    [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ] if DEBUG else []
) + [
    'https://technikwelt.shop',
    'https://www.technikwelt.shop',
]

# --- Transport hardening (M4), env-gated ---
# HSTS/nosniff/referrer/frame default on outside DEBUG. SSL redirect
# stays opt-in: behind cPanel Passenger/LiteSpeed the app may see
# plain http, and redirecting then loops; enable
# DJANGO_SECURE_SSL_REDIRECT=True only once request.is_secure() is
# known true (direct TLS, or DJANGO_TRUST_PROXY_SSL=True behind a
# proxy that sets X-Forwarded-Proto and strips client-supplied ones).
def _env_bool(name, default):
    return os.environ.get(name, str(default)).lower() in ('true', '1', 'yes')


SECURE_SSL_REDIRECT = _env_bool('DJANGO_SECURE_SSL_REDIRECT', False)
if _env_bool('DJANGO_TRUST_PROXY_SSL', False):
    SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_HSTS_SECONDS = int(os.environ.get(
    'DJANGO_SECURE_HSTS_SECONDS', '0' if DEBUG else '31536000'))
SECURE_HSTS_INCLUDE_SUBDOMAINS = _env_bool(
    'DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS', False)
SECURE_HSTS_PRELOAD = _env_bool('DJANGO_SECURE_HSTS_PRELOAD', False)
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = os.environ.get(
    'DJANGO_SECURE_REFERRER_POLICY', 'same-origin')
X_FRAME_OPTIONS = os.environ.get('DJANGO_X_FRAME_OPTIONS', 'DENY')
SESSION_COOKIE_HTTPONLY = True

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'standard': {
            'format': '%(asctime)s %(levelname)s %(name)s %(message)s',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'standard',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': os.environ.get('DJANGO_LOG_LEVEL', 'WARNING'),
    },
    'loggers': {
        'django.request': {
            'handlers': ['console'],
            'level': 'ERROR',
            'propagate': False,
        },
        'techstore': {
            'handlers': ['console'],
            'level': os.environ.get('DJANGO_LOG_LEVEL', 'INFO'),
            'propagate': False,
        },
    },
}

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
# httpOnly cookie session transport (feature 11/H7). The auth cookie
# name must NOT be SESSION_COOKIE_NAME: that is Django's own session
# cookie (cart ownership, M12), and sharing it made each overwrite
# the other. Wire name unchanged, so existing logins survive.
AUTH_COOKIE_NAME = 'techstore_session'
ADMIN_COOKIE_NAME = 'techstore_admin_session'
SESSION_COOKIE_NAME = 'techstore_django_session'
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
