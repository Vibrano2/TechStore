"""Auth/OTP notification localization DE/EN/FR/ES."""
from unittest import mock

from django.core import mail
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .i18n_messages import MESSAGES, msg, resolve_language
from .services import send_otp_email, verify_otp_and_login
from .sms_otp import send_phone_otp, verify_phone_otp

EXPECTED_SENT = {
    'de': 'Code wurde erfolgreich an Ihre E-Mail gesendet.',
    'en': 'Code was successfully sent to your email.',
    'fr': 'Le code a été envoyé avec succès à votre e-mail.',
    'es': 'El código se envió correctamente a su correo electrónico.',
}
EXPECTED_SUBJECT = {
    'de': 'Ihr TechnikWelt Bestätigungscode',
    'en': 'Your TechnikWelt confirmation code',
    'fr': 'Votre code de confirmation TechnikWelt',
    'es': 'Su código de confirmación de TechnikWelt',
}


class MessageCatalogueTests(TestCase):
    def test_all_keys_all_languages(self):
        for key, variants in MESSAGES.items():
            self.assertEqual(set(variants), {'de', 'en', 'fr', 'es'}, key)
            for text in variants.values():
                self.assertTrue(text.strip(), key)

    def test_resolve_language_precedence(self):
        class Req:
            META = {'HTTP_ACCEPT_LANGUAGE': 'fr-FR,fr;q=0.9'}
        self.assertEqual(resolve_language(Req(), {'language': 'es'}), 'es')
        self.assertEqual(resolve_language(Req(), {}), 'fr')
        self.assertEqual(resolve_language(None, {'language': 'xx'}), 'de')
        self.assertEqual(resolve_language(None, None), 'de')


@override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
class EmailOtpLocalizationTests(TestCase):
    def test_send_message_and_email_language(self):
        for lang in ('de', 'en', 'fr', 'es'):
            mail.outbox = []
            res = send_otp_email(f'user-{lang}@example.de', language=lang)
            self.assertTrue(res['success'], res)
            self.assertEqual(res['message'], EXPECTED_SENT[lang])
            self.assertEqual(len(mail.outbox), 1)
            self.assertEqual(mail.outbox[0].subject, EXPECTED_SUBJECT[lang])
            self.assertIn(msg('email_heading', lang), mail.outbox[0].alternatives[0][0])

    def test_cooldown_and_wrong_code_language(self):
        send_otp_email('cool@example.de', language='en')
        res = send_otp_email('cool@example.de', language='en')
        self.assertFalse(res['success'])
        self.assertIn('Please wait', res['error'])
        wrong = verify_otp_and_login('cool@example.de', '000000', language='fr')
        self.assertIn('Code incorrect', wrong['error'])

    def test_api_language_field_and_header(self):
        client = APIClient()
        res = client.post('/api/v1/auth/send-otp/',
                          {'email': 'api-en@example.de', 'language': 'en'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['message'], EXPECTED_SENT['en'])
        res = client.post('/api/v1/auth/send-otp/',
                          {'email': 'api-es@example.de'}, format='json',
                          HTTP_ACCEPT_LANGUAGE='es-ES')
        self.assertEqual(res.data['message'], EXPECTED_SENT['es'])
        bad = client.post('/api/v1/auth/send-otp/',
                          {'email': 'not-an-email', 'language': 'en'}, format='json')
        self.assertIn('valid email', bad.data['error'])


class SmsOtpLocalizationTests(TestCase):
    @override_settings(KYA_API_KEY='k', KYA_SENDER_ID='TechnikWelt')
    def test_sms_text_and_message_language(self):
        with mock.patch('apps.authentication.sms_otp.send_sms',
                        return_value={'success': True}) as send:
            res = send_phone_otp('+491711234567', language='en')
        self.assertTrue(res['success'])
        self.assertEqual(res['message'], 'Confirmation code sent by SMS.')
        text = send.call_args[0][1]
        self.assertIn('Your TechnikWelt confirmation code:', text)
        self.assertIn('valid for 10 minutes', text)

    def test_sms_unavailable_and_verify_language(self):
        with override_settings(KYA_API_KEY='', KYA_SENDER_ID='', DEBUG=False):
            res = send_phone_otp('+491711234568', language='fr')
        self.assertIn('indisponible', res['error'])
        wrong = verify_phone_otp('+491711234569', '123456', language='es')
        self.assertIn('no es válido', wrong['error'])
