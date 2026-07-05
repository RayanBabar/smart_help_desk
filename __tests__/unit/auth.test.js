import { signToken, verifyToken, getAuthUser, setAuthCookie, clearAuthCookie } from '@/lib/auth';

jest.mock('next/headers', () => {
  const mockCookieStore = {
    get: jest.fn(),
    set: jest.fn(),
  };
  return {
    cookies: jest.fn(() => mockCookieStore),
  };
});

describe('Authentication Library', () => {
  const payload = { id: 1, name: 'Admin', role: 'admin' };

  test('signToken should sign a token successfully', () => {
    const token = signToken(payload);
    expect(token).toBeDefined();
    const verified = verifyToken(token);
    expect(verified).toMatchObject(payload);
  });

  test('verifyToken should return null for invalid token', () => {
    const verified = verifyToken('invalid-token-value');
    expect(verified).toBeNull();
  });

  test('getAuthUser should return null if no cookie is present', async () => {
    const { cookies } = require('next/headers');
    cookies().get.mockReturnValue(null);

    const user = await getAuthUser();
    expect(user).toBeNull();
  });

  test('getAuthUser should return user details if valid cookie is present', async () => {
    const token = signToken(payload);
    const { cookies } = require('next/headers');
    cookies().get.mockReturnValue({ value: token });

    const user = await getAuthUser();
    expect(user).toMatchObject(payload);
  });

  test('setAuthCookie should set cookie correctly', async () => {
    const { cookies } = require('next/headers');
    await setAuthCookie(payload);
    expect(cookies().set).toHaveBeenCalled();
  });

  test('clearAuthCookie should delete cookie by setting expiry to epoch', async () => {
    const { cookies } = require('next/headers');
    await clearAuthCookie();
    expect(cookies().set).toHaveBeenCalledWith('auth_token', '', expect.objectContaining({
      expires: new Date(0),
    }));
  });
});
