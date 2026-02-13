import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorator to mark routes as public (no JWT authentication required)
 * 
 * Usage:
 * @Post('signup')
 * @Public()
 * signup(@Body() dto: SignupDto) { ... }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
