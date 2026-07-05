import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import db from '@/lib/db';
import { setAuthCookie, getAuthUser } from '@/lib/auth';

export async function POST(request) {
  try {
    const { fullName, email, password, role } = await request.json();

    if (!fullName || !email || !password || !role) {
      return NextResponse.json(
        { error: 'All fields (fullName, email, password, role) are required' },
        { status: 400 }
      );
    }

    // Auth validation
    const currentUser = await getAuthUser();

    if (role === 'staff') {
      // Staff accounts can only be created by an authenticated administrator
      if (!currentUser || currentUser.role !== 'admin') {
        return NextResponse.json(
          { error: 'Only administrators can create staff accounts.' },
          { status: 403 }
        );
      }
    } else if (role === 'user') {
      // Normal users can register publicly
    } else {
      // Invalid/forbidden roles (e.g. admin cannot be publicly registered)
      return NextResponse.json(
        { error: 'Invalid role selection.' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const checkUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (checkUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Insert user
    const insert = db.prepare(`
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `);
    const result = insert.run(fullName, email, hashedPassword, role);

    const userPayload = {
      id: result.lastInsertRowid,
      name: fullName,
      email: email,
      role: role
    };

    // Log the user in only if they are registering a public user account
    // (We do NOT overwrite the Admin session cookie when the Admin is creating staff)
    if (role === 'user') {
      await setAuthCookie(userPayload);
    }

    return NextResponse.json({
      success: true,
      user: userPayload
    });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
