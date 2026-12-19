import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

function sanitizeUsername(value) {
  return String(value || '').trim();
}

function sanitizePassword(value) {
  return String(value || '');
}

function getAllowedCredentials() {
  if (process.env.ADMIN_USER && process.env.ADMIN_PASS) {
    return [
      {
        username: process.env.ADMIN_USER.trim(),
        password: process.env.ADMIN_PASS,
      },
    ];
  }

  return [
    { username: 'ahmad', password: 'ahmad123' },
    { username: 'admin', password: 'admin123' },
  ];
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyUserCredentials(usernameInput, passwordInput) {
  const username = sanitizeUsername(usernameInput);
  const password = sanitizePassword(passwordInput);

  if (!username || !password) {
    return {
      success: false,
      error: 'Username and password are required.',
    };
  }

  // Safely check legacy Prisma `users` table if its `username` column exists
  try {
    const existingUser = await prisma.users.findUnique({
      where: { username },
    });

    if (existingUser) {
      const isValidPassword = await bcrypt.compare(password, existingUser.password);
      if (!isValidPassword) {
        return {
          success: false,
          error: 'Invalid username or password.',
        };
      }

      return {
        success: true,
        error: null,
        user: {
          id: existingUser.id,
          username: existingUser.username,
        },
      };
    }
  } catch (dbError) {
    // Payload CMS may own the `users` table with `email` instead of `username` (Prisma P2022)
    console.warn('Legacy prisma.users lookup skipped:', dbError?.code || dbError?.message);
  }

  const isValidFallback = getAllowedCredentials().some(
    (credential) => credential.username === username && credential.password === password,
  );

  if (!isValidFallback) {
    return {
      success: false,
      error: 'Invalid username or password.',
    };
  }

  return {
    success: true,
    error: null,
    user: {
      id: username,
      username,
    },
  };
}
