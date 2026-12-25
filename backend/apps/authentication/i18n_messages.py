"""Localized user-facing auth/OTP messages (DE/EN/FR/ES).

Language resolution: explicit ``language`` field in the request body
wins, then the ``Accept-Language`` header, then German (default
market language). Frontend sends both.
"""
SUPPORTED = ('de', 'en', 'fr', 'es')

MESSAGES = {
    'otp_create_failed': {
        'de': 'Der Bestätigungscode konnte derzeit nicht erstellt werden. Bitte versuchen Sie es in Kürze erneut.',
        'en': 'The confirmation code could not be created right now. Please try again shortly.',
        'fr': 'Le code de confirmation n’a pas pu être créé pour le moment. Veuillez réessayer dans un instant.',
        'es': 'No se pudo crear el código de confirmación en este momento. Inténtelo de nuevo en breve.',
    },
    'otp_cooldown': {
        'de': 'Bitte warten Sie noch {seconds} Sekunden, bevor Sie einen neuen Code anfordern.',
        'en': 'Please wait {seconds} more seconds before requesting a new code.',
        'fr': 'Veuillez attendre encore {seconds} secondes avant de demander un nouveau code.',
        'es': 'Espere {seconds} segundos más antes de solicitar un nuevo código.',
    },
    'otp_too_many_requests': {
        'de': 'Zu viele Code-Anforderungen. Bitte versuchen Sie es in einer Stunde erneut.',
        'en': 'Too many code requests. Please try again in one hour.',
        'fr': 'Trop de demandes de code. Veuillez réessayer dans une heure.',
        'es': 'Demasiadas solicitudes de código. Inténtelo de nuevo en una hora.',
    },
    'otp_email_sent': {
        'de': 'Code wurde erfolgreich an Ihre E-Mail gesendet.',
        'en': 'Code was successfully sent to your email.',
        'fr': 'Le code a été envoyé avec succès à votre e-mail.',
        'es': 'El código se envió correctamente a su correo electrónico.',
    },
    'otp_sent': {
        'de': 'Bestätigungscode wurde versendet.',
        'en': 'Confirmation code has been sent.',
        'fr': 'Le code de confirmation a été envoyé.',
        'es': 'Se ha enviado el código de confirmación.',
    },
    'otp_delivery_failed': {
        'de': 'Der Bestätigungscode konnte per E-Mail nicht zugestellt werden. Bitte prüfen Sie Ihre E-Mail-Adresse oder versuchen Sie es in Kürze erneut.',
        'en': 'The confirmation code could not be delivered by email. Please check your email address or try again shortly.',
        'fr': 'Le code de confirmation n’a pas pu être envoyé par e-mail. Veuillez vérifier votre adresse e-mail ou réessayer dans un instant.',
        'es': 'No se pudo enviar el código de confirmación por correo electrónico. Compruebe su dirección de correo o inténtelo de nuevo en breve.',
    },
    'otp_dev_mode': {
        'de': 'Dev-Modus: Ihr Bestätigungscode lautet: {code}',
        'en': 'Dev mode: your confirmation code is: {code}',
        'fr': 'Mode dev : votre code de confirmation est : {code}',
        'es': 'Modo dev: su código de confirmación es: {code}',
    },
    'otp_invalid_expired': {
        'de': 'Der Bestätigungscode ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an.',
        'en': 'The confirmation code is invalid or has expired. Please request a new one.',
        'fr': 'Le code de confirmation est invalide ou a expiré. Veuillez en demander un nouveau.',
        'es': 'El código de confirmación no es válido o ha caducado. Solicite uno nuevo.',
    },
    'otp_too_many_attempts': {
        'de': 'Zu viele Fehlversuche. Bitte fordern Sie einen neuen Code an.',
        'en': 'Too many failed attempts. Please request a new code.',
        'fr': 'Trop de tentatives échouées. Veuillez demander un nouveau code.',
        'es': 'Demasiados intentos fallidos. Solicite un nuevo código.',
    },
    'otp_too_many_attempts_hour': {
        'de': 'Zu viele Fehlversuche. Bitte versuchen Sie es in einer Stunde erneut.',
        'en': 'Too many failed attempts. Please try again in one hour.',
        'fr': 'Trop de tentatives échouées. Veuillez réessayer dans une heure.',
        'es': 'Demasiados intentos fallidos. Inténtelo de nuevo en una hora.',
    },
    'otp_wrong_code': {
        'de': 'Falscher Code. Noch {remaining} Versuch(e) übrig.',
        'en': 'Wrong code. {remaining} attempt(s) remaining.',
        'fr': 'Code incorrect. Il reste {remaining} tentative(s).',
        'es': 'Código incorrecto. Quedan {remaining} intento(s).',
    },
    'otp_sms_sent': {
        'de': 'Bestätigungscode per SMS versendet.',
        'en': 'Confirmation code sent by SMS.',
        'fr': 'Code de confirmation envoyé par SMS.',
        'es': 'Código de confirmación enviado por SMS.',
    },
    'otp_sms_unavailable': {
        'de': 'SMS-Anmeldung ist derzeit nicht verfügbar.',
        'en': 'SMS sign-in is currently unavailable.',
        'fr': 'La connexion par SMS est actuellement indisponible.',
        'es': 'El inicio de sesión por SMS no está disponible actualmente.',
    },
    'otp_sms_too_many': {
        'de': 'Zu viele Codes für diese Nummer. Bitte später erneut versuchen.',
        'en': 'Too many codes for this number. Please try again later.',
        'fr': 'Trop de codes pour ce numéro. Veuillez réessayer plus tard.',
        'es': 'Demasiados códigos para este número. Inténtelo de nuevo más tarde.',
    },
    'phone_invalid_intl': {
        'de': 'Bitte eine gültige Telefonnummer im internationalen Format angeben.',
        'en': 'Please enter a valid phone number in international format.',
        'fr': 'Veuillez saisir un numéro de téléphone valide au format international.',
        'es': 'Introduzca un número de teléfono válido en formato internacional.',
    },
    'phone_invalid': {
        'de': 'Ungültige Telefonnummer.',
        'en': 'Invalid phone number.',
        'fr': 'Numéro de téléphone invalide.',
        'es': 'Número de teléfono no válido.',
    },
    'sms_text': {
        'de': 'Ihr TechnikWelt Bestätigungscode: {code} (gültig {minutes} Minuten)',
        'en': 'Your TechnikWelt confirmation code: {code} (valid for {minutes} minutes)',
        'fr': 'Votre code de confirmation TechnikWelt : {code} (valable {minutes} minutes)',
        'es': 'Su código de confirmación de TechnikWelt: {code} (válido durante {minutes} minutos)',
    },
    'email_subject': {
        'de': 'Ihr TechnikWelt Bestätigungscode',
        'en': 'Your TechnikWelt confirmation code',
        'fr': 'Votre code de confirmation TechnikWelt',
        'es': 'Su código de confirmación de TechnikWelt',
    },
    'email_tagline': {
        'de': 'Sicherer Einmal-Login & Registrierung',
        'en': 'Secure one-time sign-in & registration',
        'fr': 'Connexion unique sécurisée et inscription',
        'es': 'Inicio de sesión único seguro y registro',
    },
    'email_heading': {
        'de': 'Ihr Bestätigungscode (OTP)',
        'en': 'Your confirmation code (OTP)',
        'fr': 'Votre code de confirmation (OTP)',
        'es': 'Su código de confirmación (OTP)',
    },
    'email_intro': {
        'de': 'Verwenden Sie den folgenden 6-stelligen Code, um sich sicher bei TechnikWelt anzumelden oder Ihr Konto zu erstellen:',
        'en': 'Use the following 6-digit code to securely sign in to TechnikWelt or create your account:',
        'fr': 'Utilisez le code à 6 chiffres suivant pour vous connecter en toute sécurité à TechnikWelt ou créer votre compte :',
        'es': 'Utilice el siguiente código de 6 dígitos para iniciar sesión de forma segura en TechnikWelt o crear su cuenta:',
    },
    'email_expiry': {
        'de': 'Dieser Code ist <strong>10 Minuten</strong> gültig. Falls Sie diesen Code nicht angefordert haben, können Sie diese Nachricht ignorieren.',
        'en': 'This code is valid for <strong>10 minutes</strong>. If you did not request this code, you can ignore this message.',
        'fr': 'Ce code est valable <strong>10 minutes</strong>. Si vous n’avez pas demandé ce code, vous pouvez ignorer ce message.',
        'es': 'Este código es válido durante <strong>10 minutos</strong>. Si no solicitó este código, puede ignorar este mensaje.',
    },
    'email_text_body': {
        'de': 'TechnikWelt - Ihr Bestätigungscode (OTP)\n\nIhr 6-stelliger Bestätigungscode lautet: {code}\n\nDieser Code ist 10 Minuten gültig.\n\nFalls Sie diesen Code nicht angefordert haben, können Sie diese Nachricht ignorieren.\n\nTechnikWelt\n',
        'en': 'TechnikWelt - Your confirmation code (OTP)\n\nYour 6-digit confirmation code is: {code}\n\nThis code is valid for 10 minutes.\n\nIf you did not request this code, you can ignore this message.\n\nTechnikWelt\n',
        'fr': 'TechnikWelt - Votre code de confirmation (OTP)\n\nVotre code de confirmation à 6 chiffres est : {code}\n\nCe code est valable 10 minutes.\n\nSi vous n’avez pas demandé ce code, vous pouvez ignorer ce message.\n\nTechnikWelt\n',
        'es': 'TechnikWelt - Su código de confirmación (OTP)\n\nSu código de confirmación de 6 dígitos es: {code}\n\nEste código es válido durante 10 minutos.\n\nSi no solicitó este código, puede ignorar este mensaje.\n\nTechnikWelt\n',
    },
    'send_server_error': {
        'de': 'Serverfehler beim Anfordern des Codes. Bitte versuchen Sie es erneut.',
        'en': 'Server error while requesting the code. Please try again.',
        'fr': 'Erreur du serveur lors de la demande du code. Veuillez réessayer.',
        'es': 'Error del servidor al solicitar el código. Inténtelo de nuevo.',
    },
    'verify_error': {
        'de': 'Fehler bei der Code-Überprüfung. Bitte versuchen Sie es erneut.',
        'en': 'Error verifying the code. Please try again.',
        'fr': 'Erreur lors de la vérification du code. Veuillez réessayer.',
        'es': 'Error al verificar el código. Inténtelo de nuevo.',
    },
    'email_invalid': {
        'de': 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
        'en': 'Please enter a valid email address.',
        'fr': 'Veuillez saisir une adresse e-mail valide.',
        'es': 'Introduzca una dirección de correo electrónico válida.',
    },
    'otp_format': {
        'de': 'Der OTP-Code muss genau 6 Ziffern enthalten.',
        'en': 'The OTP code must contain exactly 6 digits.',
        'fr': 'Le code OTP doit contenir exactement 6 chiffres.',
        'es': 'El código OTP debe contener exactamente 6 dígitos.',
    },
    'logged_out': {
        'de': 'Erfolgreich abgemeldet.',
        'en': 'Successfully signed out.',
        'fr': 'Déconnexion réussie.',
        'es': 'Sesión cerrada correctamente.',
    },
    'consent_type_invalid': {
        'de': 'Ungültiger Einwilligungstyp.',
        'en': 'Invalid consent type.',
        'fr': 'Type de consentement invalide.',
        'es': 'Tipo de consentimiento no válido.',
    },
    'delete_confirm_email': {
        'de': 'Bitte bestätigen Sie die Löschung mit Ihrer E-Mail-Adresse.',
        'en': 'Please confirm the deletion with your email address.',
        'fr': 'Veuillez confirmer la suppression avec votre adresse e-mail.',
        'es': 'Confirme la eliminación con su dirección de correo electrónico.',
    },
    'delete_admin_forbidden': {
        'de': 'Admin-Konten können nicht selbst gelöscht werden.',
        'en': 'Admin accounts cannot delete themselves.',
        'fr': 'Les comptes administrateur ne peuvent pas se supprimer eux-mêmes.',
        'es': 'Las cuentas de administrador no pueden eliminarse a sí mismas.',
    },
    'account_deleted': {
        'de': 'Ihr Konto wurde gelöscht.',
        'en': 'Your account has been deleted.',
        'fr': 'Votre compte a été supprimé.',
        'es': 'Su cuenta ha sido eliminada.',
    },
    'admin_permission_required': {
        'de': 'Keine Administrator-Berechtigung.',
        'en': 'No administrator permission.',
        'fr': 'Aucune autorisation d’administrateur.',
        'es': 'Sin permiso de administrador.',
    },
    'mfa_already_active': {
        'de': 'MFA ist bereits aktiv.',
        'en': 'MFA is already active.',
        'fr': 'La MFA est déjà active.',
        'es': 'La MFA ya está activa.',
    },
    'code_invalid': {
        'de': 'Ungültiger Code.',
        'en': 'Invalid code.',
        'fr': 'Code invalide.',
        'es': 'Código no válido.',
    },
    'relogin_required': {
        'de': 'Bitte melden Sie sich erneut an.',
        'en': 'Please sign in again.',
        'fr': 'Veuillez vous reconnecter.',
        'es': 'Vuelva a iniciar sesión.',
    },
    'sms_send_failed': {
        'de': 'SMS konnte nicht gesendet werden.',
        'en': 'SMS could not be sent.',
        'fr': 'Le SMS n’a pas pu être envoyé.',
        'es': 'No se pudo enviar el SMS.',
    },
    'unknown_action': {
        'de': 'Unbekannte Aktion.',
        'en': 'Unknown action.',
        'fr': 'Action inconnue.',
        'es': 'Acción desconocida.',
    },
}


def normalize_language(value):
    if not value:
        return 'de'
    code = str(value).strip().lower().replace('_', '-')[:2]
    return code if code in SUPPORTED else 'de'


def resolve_language(request=None, data=None):
    """Explicit body language > Accept-Language header > German."""
    if data:
        try:
            lang = data.get('language')
        except AttributeError:
            lang = None
        if lang and str(lang).strip().lower()[:2] in SUPPORTED:
            return normalize_language(lang)
    if request is not None:
        header = request.META.get('HTTP_ACCEPT_LANGUAGE', '')
        for part in header.split(','):
            code = part.strip().split(';')[0].strip().lower()[:2]
            if code in SUPPORTED:
                return code
    return 'de'


def msg(key, language='de', **fmt):
    lang = normalize_language(language)
    template = MESSAGES[key].get(lang) or MESSAGES[key]['de']
    return template.format(**fmt) if fmt else template
