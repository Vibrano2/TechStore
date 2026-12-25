"""SMTP backend with an env-configured HELO/EHLO hostname (M11).

Replaces the old settings monkeypatch of Django's DNS_NAME internals.
cPanel/Exim rejects an invalid HELO name with '550 Access denied';
set EMAIL_LOCAL_HOSTNAME to the shop's FQDN in the server .env.
When unset, Django's cached local FQDN is used unchanged.
"""
from django.conf import settings
from django.core.mail.backends.smtp import EmailBackend as SMTPEmailBackend
from django.core.mail.utils import DNS_NAME


class TechStoreSMTPBackend(SMTPEmailBackend):
    def open(self):
        if self.connection:
            return False
        if self._partial_connection is not None:
            self._close_connection(self._partial_connection)
            self._partial_connection = None
        local_hostname = getattr(settings, 'EMAIL_LOCAL_HOSTNAME', '') \
            or DNS_NAME.get_fqdn()
        connection_params = {'local_hostname': local_hostname}
        if self.timeout is not None:
            connection_params['timeout'] = self.timeout
        if self.use_ssl:
            connection_params['context'] = self.ssl_context
        try:
            self._partial_connection = self.connection_class(
                self.host, self.port, **connection_params)
            if not self.use_ssl and self.use_tls:
                self._partial_connection.starttls(context=self.ssl_context)
            if self.username and self.password:
                self._partial_connection.login(self.username, self.password)
            self.connection = self._partial_connection
            self._partial_connection = None
            return True
        except OSError:
            if not self.fail_silently:
                raise
