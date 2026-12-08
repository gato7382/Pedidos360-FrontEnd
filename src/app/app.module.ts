import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { LOCALE_ID, NgModule } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCl from '@angular/common/locales/es-CL';
import { BrowserModule } from '@angular/platform-browser';
import {
  InteractionType,
  BrowserCacheLocation,
  PublicClientApplication
} from '@azure/msal-browser';
import {
  MsalGuard,
  MsalBroadcastService,
  MsalInterceptor,
  MsalModule,
  MsalService
} from '@azure/msal-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { HomeComponent } from './home.component';
import { RedirectComponent } from './redirect.component';
import { apiBaseUrl, redirectPath, runtimeConfig } from './runtime-config';
import { WorkspaceComponent } from './workspace.component';
import { AuditTabComponent } from './tabs/audit/audit-tab.component';
import { CatalogTabComponent } from './tabs/catalog/catalog-tab.component';
import { KafkaTabComponent } from './tabs/kafka/kafka-tab.component';
import { OrdersTabComponent } from './tabs/orders/orders-tab.component';
import { ReportsTabComponent } from './tabs/reports/reports-tab.component';
import { OrderDetailComponent } from './pages/order-detail/order-detail.component';
import { staffGuard } from './shared/staff.guard';

// Formato chileno: $89.999 y fechas dd-MM-yyyy
registerLocaleData(localeEsCl);

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    RedirectComponent,
    WorkspaceComponent,
    OrdersTabComponent,
    CatalogTabComponent,
    AuditTabComponent,
    ReportsTabComponent,
    KafkaTabComponent,
    OrderDetailComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    RouterModule.forRoot([
      { path: '', component: HomeComponent, pathMatch: 'full' },
      { path: redirectPath.slice(1), component: RedirectComponent },
      { path: 'workspace', component: WorkspaceComponent, canActivate: [MsalGuard] },
      { path: 'workspace/pedidos/:id', component: OrderDetailComponent, canActivate: [MsalGuard, staffGuard] },
      { path: '**', redirectTo: '' }
    ]),
    MsalModule.forRoot(
      new PublicClientApplication({
        auth: {
          clientId: runtimeConfig.clientId,
          authority: `https://login.microsoftonline.com/${runtimeConfig.tenantId}`,
          redirectUri: `${window.location.origin}${redirectPath}`,
          postLogoutRedirectUri: `${window.location.origin}/`
        },
        cache: { cacheLocation: BrowserCacheLocation.SessionStorage }
      }),
      {
        interactionType: InteractionType.Redirect,
        authRequest: { scopes: [runtimeConfig.scope] },
        loginFailedRoute: '/'
      },
      {
        interactionType: InteractionType.Redirect,
        strictMatching: true,
        protectedResourceMap: new Map([
          [`${apiBaseUrl}/api/*`, [runtimeConfig.scope]]
        ])
      }
    )
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'es-CL' },
    MsalGuard,
    MsalService,
    MsalBroadcastService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: MsalInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
