import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/auth.guard';
import { RolesGuard } from './auth/roles.guard';

/**
 * Global Guards Module
 * 
 * This module registers all global guards for the application.
 * Guards are applied to all routes by default using APP_GUARD provider.
 * 
 * - JwtAuthGuard: Validates JWT tokens on all routes
 * - RolesGuard: Validates user roles based on @Roles() decorator
 * 
 * Import this module in AppModule to enable global guard registration.
 * Note: JwtModule should be imported globally in AppModule for JwtAuthGuard to work.
 */
@Module({
    providers: [
        {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
        },
        {
            provide: APP_GUARD,
            useClass: RolesGuard,
        },
    ],
})
export class GuardsModule { }
