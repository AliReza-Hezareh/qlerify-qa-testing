// Publik konfiguration som appens egen JavaScript-bundle levererar till alla besökare.
// Källa: https://app.qlerify.com/js/app.a5ae8899.js, läst 2026-12-01.
//
// Appens bundle innehåller grenar som byter konfigurationskälla när window.Cypress
// finns. I den grenen läses värdena nedan med Cypress.env(...). Utan dem kan appen
// inte logga in eller hämta data när den körs i Cypress.
//
// Detta är inga hemligheter. Samma värden ligger öppet i den publika bundlen.

export const cypressAppConfig = {
  VUE_APP_AWS_REGION: 'eu-central-1',
  VUE_APP_APPSYNC_REGION: 'eu-central-1',
  VUE_APP_COGNITO_USER_POOL_ID: 'eu-central-1_P2RWCoHuw',
  VUE_APP_COGNITO_USER_POOL_CLIENT_ID: '7js3tdan2j5jdek0jj7mhk8m8m',
  VUE_APP_COGNITO_DOMAIN: 'agiledesigner-prod-oauth.qlerify.com',
  VUE_APP_APPSYNC_GRAPHQL_ENDPOINT:
    'https://jwtgygvdpfgkrohjk6tpbwaduu.appsync-api.eu-central-1.amazonaws.com/graphql',
};
