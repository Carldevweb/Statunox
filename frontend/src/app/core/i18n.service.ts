import { Injectable, Pipe, PipeTransform, signal } from '@angular/core';
import { Language } from './models';

const messages = {
  FR: {
    brandTagline: 'Surveillance simple. Confiance continue.',
    navOverview: 'Vue d’ensemble', navMonitors: 'Moniteurs', navIncidents: 'Incidents',
    navSettings: 'Paramètres', navDocs: 'Aide & documentation',
    landingEyebrow: 'Observabilité conçue pour les équipes modernes',
    landingTitleA: 'Vos services.', landingTitleB: 'Toujours sous contrôle.',
    landingBody: 'Surveillez vos sites et API, détectez les incidents avant vos utilisateurs et recevez une alerte au bon moment.',
    landingCta: 'Commencer gratuitement', landingLogin: 'Se connecter',
    liveStatus: 'SURVEILLANCE EN DIRECT', allSystems: 'Tous les systèmes opérationnels',
    checksToday: 'contrôles aujourd’hui', responseTime: 'Temps de réponse', uptime: 'Disponibilité',
    secureByDesign: 'Sécurisé par conception',
    secureBody: 'Isolation par compte, cookies HttpOnly et protection SSRF intégrée.',
    realtime: 'Temps réel', realtimeBody: 'Les statuts et incidents arrivent instantanément grâce aux événements SSE.',
    bilingual: 'Bilingue dès le départ',
    bilingualBody: 'Interface, validations et notifications disponibles en français et en anglais.',
    loginTitle: 'Heureux de vous revoir', loginBody: 'Connectez-vous pour retrouver vos services.',
    registerTitle: 'Créer votre espace', registerBody: 'Lancez votre première surveillance en quelques minutes.',
    name: 'Nom', namePlaceholder: 'Marie Dupont', email: 'Adresse e-mail', password: 'Mot de passe',
    passwordHint: '12 caractères minimum', loginAction: 'Se connecter', registerAction: 'Créer mon compte',
    noAccount: 'Pas encore de compte ?', hasAccount: 'Déjà un compte ?', createAccount: 'Créer un compte',
    forgotPassword: 'Mot de passe oublié ?', forgotTitle: 'Retrouver votre compte',
    forgotBody: 'Recevez un lien de réinitialisation valable 30 minutes.', forgotAction: 'Envoyer le lien',
    backLogin: 'Revenir à la connexion', emailSent: 'Si ce compte existe, un e-mail vient d’être envoyé.',
    resetTitle: 'Nouveau mot de passe', resetBody: 'Choisissez un mot de passe robuste pour sécuriser votre compte.',
    resetAction: 'Réinitialiser le mot de passe', resetSuccess: 'Votre mot de passe a été mis à jour.',
    verifyTitle: 'Vérification de l’adresse e-mail', verifySuccess: 'Votre adresse e-mail est maintenant vérifiée.',
    invalidToken: 'Ce lien est invalide, expiré ou déjà utilisé.',
    loggingIn: 'Connexion…', registering: 'Création…', formError: 'Vérifiez les informations saisies.',
    VALIDATION_ERROR: 'Vérifiez les informations saisies.',
    INVALID_CREDENTIALS: 'Adresse e-mail ou mot de passe incorrect.',
    EMAIL_ALREADY_REGISTERED: 'Un compte utilise déjà cette adresse e-mail.',
    REFRESH_TOKEN_MISSING: 'Votre session a expiré. Reconnectez-vous.',
    TOKEN_INVALID: 'Ce lien est invalide.',
    TOKEN_EXPIRED_OR_USED: 'Ce lien a expiré ou a déjà été utilisé.',
    MONITOR_LIMIT_REACHED: 'La limite de 20 moniteurs est atteinte.',
    MONITOR_PAUSED: 'Un moniteur en pause ne peut pas être contrôlé.',
    MONITOR_FREQUENCY_INVALID: 'Choisissez une fréquence de 5, 15, 30 ou 60 minutes.',
    METRICS_PERIOD_INVALID: 'Choisissez une période de 24 heures, 7 jours ou 30 jours.',
    URL_INVALID: 'L’URL saisie est invalide.',
    URL_SCHEME_INVALID: 'Seules les URL HTTP et HTTPS sont autorisées.',
    URL_HOST_INVALID: 'L’URL doit contenir un hôte public et aucune information d’identification.',
    URL_PRIVATE_DESTINATION: 'Les destinations privées ou internes ne sont pas autorisées.',
    URL_HOST_UNRESOLVED: 'Le nom d’hôte ne peut pas être résolu.',
    TIMEZONE_INVALID: 'Le fuseau horaire sélectionné est invalide.',
    MONITOR_NOT_FOUND: 'Ce moniteur est introuvable.',
    INCIDENT_NOT_FOUND: 'Cet incident est introuvable.',
    USER_NOT_FOUND: 'Ce compte est introuvable.',
    NOT_FOUND: 'La ressource demandée est introuvable.',
    ACCESS_DENIED: 'Vous n’avez pas accès à cette ressource.',
    INTERNAL_ERROR: 'Une erreur inattendue est survenue.',
    BUSINESS_RULE: 'Cette opération ne peut pas être effectuée.',
    HTTP_STATUS_MISMATCH: 'Le statut HTTP reçu ne correspond pas au statut attendu.',
    CHECK_REDIRECT_UNSAFE: 'La cible a renvoyé une redirection non autorisée ou excessive.',
    CHECK_INTERRUPTED: 'Le contrôle a été interrompu.',
    CHECK_NETWORK_ERROR: 'La cible n’a pas pu être contactée.',
    CHECK_FAILED: 'Le contrôle HTTP a échoué.',
    hello: 'Bonjour', dashboardSubtitle: 'Voici l’état de votre infrastructure.', addMonitor: 'Ajouter un moniteur',
    totalMonitors: 'Moniteurs', operational: 'Opérationnels', degraded: 'Dégradés', down: 'Indisponibles',
    availability30d: 'Disponibilité · 30 j', averageResponse: 'Réponse moyenne',
    openIncidents: 'Incidents ouverts', responseEvolution: 'Évolution du temps de réponse',
    last24h: '24 heures', last7d: '7 jours', last30d: '30 jours', live: 'En direct',
    recentMonitors: 'Moniteurs récents', viewAll: 'Tout afficher', status: 'Statut',
    lastCheck: 'Dernier contrôle', actions: 'Actions', justNow: 'À l’instant',
    minutesAgo: 'il y a {{count}} min',
    serviceUnavailable: 'Service momentanément indisponible',
    serviceUnavailableBody: 'Impossible de charger les données réelles. Vérifiez le backend puis réessayez.',
    monitorUnavailable: 'Moniteur indisponible',
    retry: 'Réessayer', checks: 'Contrôles', successfulChecks: 'Contrôles réussis',
    availabilityPeriod: 'Disponibilité sur la période',
    backMonitors: 'Retour aux moniteurs', checkNow: 'Contrôler maintenant',
    checkingNow: 'Contrôle en cours…', checkFailed: 'Le contrôle a échoué. Réessayez dans un instant.',
    lastHttpStatus: 'Dernier statut HTTP', realCheckData: 'Données issues des contrôles réels',
    recentChecks: 'Contrôles récents', recentChecksBody: 'Historique des dernières requêtes exécutées.',
    noChecks: 'Aucun contrôle disponible', checkedAt: 'Date du contrôle', details: 'Détails',
    successful: 'Réussi', failed: 'Échoué',
    noChartData: 'Aucun contrôle disponible pour cette période.',
    monitorsTitle: 'Moniteurs', monitorsSubtitle: 'Surveillez vos sites et API depuis un seul endroit.',
    search: 'Rechercher un moniteur', monitor: 'Moniteur', response: 'Réponse',
    availability: 'Disponibilité', emptyMonitors: 'Aucun moniteur pour le moment',
    emptyMonitorsBody: 'Ajoutez votre première URL et Statunox s’occupe du reste.',
    newMonitor: 'Nouveau moniteur', editMonitor: 'Modifier le moniteur', monitorName: 'Nom du moniteur',
    url: 'URL HTTP/HTTPS', frequency: 'Fréquence', expectedCode: 'Code HTTP attendu',
    degradedThreshold: 'Seuil de dégradation', monitoringEnabled: 'Surveillance active',
    enabledBody: 'Les contrôles automatiques seront exécutés selon la fréquence choisie.',
    cancel: 'Annuler', saveMonitor: 'Enregistrer le moniteur', save: 'Enregistrer', saving: 'Enregistrement…',
    incidentsTitle: 'Incidents', incidentsSubtitle: 'Suivez les pannes, alertes et rétablissements.',
    incidentCause: 'Cause', startedAt: 'Début', duration: 'Durée', noIncidents: 'Aucun incident',
    noIncidentsBody: 'Bonne nouvelle : aucun incident n’a été détecté.', resolved: 'Résolu',
    settingsTitle: 'Paramètres', settingsSubtitle: 'Personnalisez votre compte et vos notifications.',
    profile: 'Profil', displayName: 'Nom affiché', language: 'Langue', timezone: 'Fuseau horaire',
    emailAlerts: 'Alertes par e-mail',
    emailAlertsBody: 'Recevoir un message à l’ouverture et à la résolution d’un incident.',
    french: 'Français', english: 'English', signOut: 'Se déconnecter',
    pageNotFound: 'Cette page semble hors ligne',
    pageNotFoundBody: 'Le lien demandé n’existe pas ou a été déplacé.',
    backHome: 'Revenir à l’accueil', paused: 'En pause', loading: 'Chargement…',
  },
  EN: {
    brandTagline: 'Simple monitoring. Continuous trust.',
    navOverview: 'Overview', navMonitors: 'Monitors', navIncidents: 'Incidents',
    navSettings: 'Settings', navDocs: 'Help & documentation',
    landingEyebrow: 'Observability designed for modern teams',
    landingTitleA: 'Your services.', landingTitleB: 'Always under control.',
    landingBody: 'Monitor your websites and APIs, detect incidents before your users do, and get alerted at the right time.',
    landingCta: 'Start for free', landingLogin: 'Sign in', liveStatus: 'LIVE MONITORING',
    allSystems: 'All systems operational', checksToday: 'checks today',
    responseTime: 'Response time', uptime: 'Uptime', secureByDesign: 'Secure by design',
    secureBody: 'Per-account isolation, HttpOnly cookies, and built-in SSRF protection.',
    realtime: 'Real time', realtimeBody: 'Statuses and incidents arrive instantly through SSE events.',
    bilingual: 'Bilingual from day one',
    bilingualBody: 'Interface, validation, and notifications are available in French and English.',
    loginTitle: 'Welcome back', loginBody: 'Sign in to get back to your services.',
    registerTitle: 'Create your workspace', registerBody: 'Launch your first monitor in a few minutes.',
    name: 'Name', namePlaceholder: 'Marie Dupont', email: 'Email address', password: 'Password',
    passwordHint: '12 characters minimum', loginAction: 'Sign in', registerAction: 'Create my account',
    noAccount: 'New to Statunox?', hasAccount: 'Already have an account?', createAccount: 'Create an account',
    forgotPassword: 'Forgot password?', forgotTitle: 'Recover your account',
    forgotBody: 'Receive a password reset link valid for 30 minutes.', forgotAction: 'Send reset link',
    backLogin: 'Back to sign in', emailSent: 'If the account exists, an email has just been sent.',
    resetTitle: 'New password', resetBody: 'Choose a strong password to secure your account.',
    resetAction: 'Reset password', resetSuccess: 'Your password has been updated.',
    verifyTitle: 'Email verification', verifySuccess: 'Your email address is now verified.',
    invalidToken: 'This link is invalid, expired, or has already been used.',
    loggingIn: 'Signing in…', registering: 'Creating…', formError: 'Please check the information provided.',
    VALIDATION_ERROR: 'Please check the information provided.',
    INVALID_CREDENTIALS: 'The email address or password is incorrect.',
    EMAIL_ALREADY_REGISTERED: 'An account already uses this email address.',
    REFRESH_TOKEN_MISSING: 'Your session has expired. Please sign in again.',
    TOKEN_INVALID: 'This link is invalid.',
    TOKEN_EXPIRED_OR_USED: 'This link has expired or has already been used.',
    MONITOR_LIMIT_REACHED: 'The limit of 20 monitors has been reached.',
    MONITOR_PAUSED: 'A paused monitor cannot be checked.',
    MONITOR_FREQUENCY_INVALID: 'Choose a frequency of 5, 15, 30, or 60 minutes.',
    METRICS_PERIOD_INVALID: 'Choose a period of 24 hours, 7 days, or 30 days.',
    URL_INVALID: 'The URL is invalid.',
    URL_SCHEME_INVALID: 'Only HTTP and HTTPS URLs are allowed.',
    URL_HOST_INVALID: 'The URL must contain a public host and no credentials.',
    URL_PRIVATE_DESTINATION: 'Private or internal destinations are not allowed.',
    URL_HOST_UNRESOLVED: 'The host name could not be resolved.',
    TIMEZONE_INVALID: 'The selected timezone is invalid.',
    MONITOR_NOT_FOUND: 'This monitor could not be found.',
    INCIDENT_NOT_FOUND: 'This incident could not be found.',
    USER_NOT_FOUND: 'This account could not be found.',
    NOT_FOUND: 'The requested resource could not be found.',
    ACCESS_DENIED: 'You do not have access to this resource.',
    INTERNAL_ERROR: 'An unexpected error occurred.',
    BUSINESS_RULE: 'This operation cannot be performed.',
    HTTP_STATUS_MISMATCH: 'The received HTTP status does not match the expected status.',
    CHECK_REDIRECT_UNSAFE: 'The target returned an unsafe or excessive redirect.',
    CHECK_INTERRUPTED: 'The check was interrupted.',
    CHECK_NETWORK_ERROR: 'The target could not be reached.',
    CHECK_FAILED: 'The HTTP check failed.',
    hello: 'Hello', dashboardSubtitle: 'Here is the current state of your infrastructure.', addMonitor: 'Add monitor',
    totalMonitors: 'Monitors', operational: 'Operational', degraded: 'Degraded', down: 'Down',
    availability30d: 'Uptime · 30d', averageResponse: 'Average response', openIncidents: 'Open incidents',
    responseEvolution: 'Response time evolution', last24h: '24 hours', last7d: '7 days',
    last30d: '30 days', live: 'Live', recentMonitors: 'Recent monitors', viewAll: 'View all',
    status: 'Status', lastCheck: 'Last check', actions: 'Actions', justNow: 'Just now',
    minutesAgo: '{{count}} min ago',
    serviceUnavailable: 'Service temporarily unavailable',
    serviceUnavailableBody: 'Real data could not be loaded. Check the backend and try again.',
    monitorUnavailable: 'Monitor unavailable',
    retry: 'Try again', checks: 'Checks', successfulChecks: 'Successful checks',
    availabilityPeriod: 'Uptime over the selected period',
    backMonitors: 'Back to monitors', checkNow: 'Check now',
    checkingNow: 'Checking…', checkFailed: 'The check failed. Please try again shortly.',
    lastHttpStatus: 'Latest HTTP status', realCheckData: 'Data from actual checks',
    recentChecks: 'Recent checks', recentChecksBody: 'History of the latest requests performed.',
    noChecks: 'No checks available', checkedAt: 'Checked at', details: 'Details',
    successful: 'Successful', failed: 'Failed',
    noChartData: 'No checks are available for this period.',
    monitorsTitle: 'Monitors', monitorsSubtitle: 'Monitor all your sites and APIs from one place.',
    search: 'Search monitors', monitor: 'Monitor', response: 'Response', availability: 'Uptime',
    emptyMonitors: 'No monitors yet', emptyMonitorsBody: 'Add your first URL and Statunox will take care of the rest.',
    newMonitor: 'New monitor', editMonitor: 'Edit monitor', monitorName: 'Monitor name',
    url: 'HTTP/HTTPS URL', frequency: 'Frequency', expectedCode: 'Expected HTTP code',
    degradedThreshold: 'Degraded threshold', monitoringEnabled: 'Monitoring enabled',
    enabledBody: 'Automatic checks will run at the selected frequency.', cancel: 'Cancel',
    saveMonitor: 'Save monitor', save: 'Save', saving: 'Saving…', incidentsTitle: 'Incidents',
    incidentsSubtitle: 'Track outages, alerts, and recoveries.', incidentCause: 'Cause',
    startedAt: 'Started', duration: 'Duration', noIncidents: 'No incidents',
    noIncidentsBody: 'Good news: no incident has been detected.', resolved: 'Resolved',
    settingsTitle: 'Settings', settingsSubtitle: 'Customize your account and notifications.',
    profile: 'Profile', displayName: 'Display name', language: 'Language', timezone: 'Timezone',
    emailAlerts: 'Email alerts',
    emailAlertsBody: 'Receive a message when an incident opens and when it resolves.',
    french: 'Français', english: 'English', signOut: 'Sign out',
    pageNotFound: 'This page looks offline',
    pageNotFoundBody: 'The requested link does not exist or has moved.',
    backHome: 'Back to home', paused: 'Paused', loading: 'Loading…'
  }
} as const;

export type TranslationKey = keyof typeof messages.FR;

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly language = signal<Language>(this.initialLanguage());
  setLanguage(language: Language): void {
    this.language.set(language);
    localStorage.setItem('statunox-language', language);
    document.documentElement.lang = language.toLowerCase();
  }
  translate(key: TranslationKey, params?: Record<string, string | number>): string {
    let value: string = messages[this.language()][key];
    for (const [name, replacement] of Object.entries(params ?? {})) {
      value = value.replace(`{{${name}}}`, String(replacement));
    }
    return value;
  }
  apiErrorKey(code: unknown, fallback: TranslationKey = 'formError'): TranslationKey {
    return typeof code === 'string' && Object.hasOwn(messages.FR, code)
      ? code as TranslationKey
      : fallback;
  }
  private initialLanguage(): Language {
    const saved = localStorage.getItem('statunox-language');
    if (saved === 'FR' || saved === 'EN') return saved;
    return navigator.language.toLowerCase().startsWith('fr') ? 'FR' : 'EN';
  }
}

@Pipe({ name: 't', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  constructor(private readonly i18n: I18nService) {}
  transform(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.translate(key, params);
  }
}
