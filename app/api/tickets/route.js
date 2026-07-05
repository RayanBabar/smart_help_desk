import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import path from 'path';

export async function GET(request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let tickets = [];
    if (user.role === 'admin') {
      // Return all tickets with submitter name and assignee name
      tickets = db.prepare(`
        SELECT t.*, u1.name as submitter_name, u2.name as assignee_name 
        FROM tickets t
        LEFT JOIN users u1 ON t.submitted_by = u1.id
        LEFT JOIN users u2 ON t.assigned_to = u2.id
        ORDER BY t.created_at DESC
      `).all();
    } else if (user.role === 'staff') {
      // Return tickets assigned to staff with submitter name
      tickets = db.prepare(`
        SELECT t.*, u1.name as submitter_name, u2.name as assignee_name 
        FROM tickets t
        LEFT JOIN users u1 ON t.submitted_by = u1.id
        LEFT JOIN users u2 ON t.assigned_to = u2.id
        WHERE t.assigned_to = ?
        ORDER BY t.created_at DESC
      `).all(user.id);
    } else {
      // Return user's own tickets
      tickets = db.prepare(`
        SELECT t.*, u1.name as submitter_name, u2.name as assignee_name 
        FROM tickets t
        LEFT JOIN users u1 ON t.submitted_by = u1.id
        LEFT JOIN users u2 ON t.assigned_to = u2.id
        WHERE t.submitted_by = ?
        ORDER BY t.created_at DESC
      `).all(user.id);
    }

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Fetch tickets error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (user.role !== 'user') {
      return NextResponse.json({ error: 'Only regular users can submit tickets' }, { status: 403 });
    }

    const contentType = request.headers.get('content-type') || '';
    let title, description, category, priority, attachmentName = null, attachmentPath = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      title = formData.get('title');
      description = formData.get('description');
      category = formData.get('category');
      priority = formData.get('priority');
      const file = formData.get('attachment');

      if (file && file.size > 0) {
        attachmentName = file.name;
        // Sanitize name to prevent directory traversal
        const sanitizedName = Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        
        const { mkdir, writeFile } = require('fs/promises');
        await mkdir(uploadDir, { recursive: true });
        
        const buffer = Buffer.from(await file.arrayBuffer());
        const filePath = path.join(uploadDir, sanitizedName);
        await writeFile(filePath, buffer);
        
        attachmentPath = `/uploads/${sanitizedName}`;
      }
    } else {
      const body = await request.json();
      title = body.title;
      description = body.description;
      category = body.category;
      priority = body.priority;
      attachmentName = body.attachmentName || null;
      attachmentPath = body.attachmentPath || null;
    }

    if (!title || !description || !category || !priority) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['low', 'medium', 'high'].includes(priority.toLowerCase())) {
      return NextResponse.json({ error: 'Invalid priority value' }, { status: 400 });
    }

    // Insert ticket
    const insertTicket = db.prepare(`
      INSERT INTO tickets (title, description, category, priority, status, submitted_by, attachment_name, attachment_path)
      VALUES (?, ?, ?, ?, 'Pending', ?, ?, ?)
    `);
    
    const result = insertTicket.run(
      title,
      description,
      category,
      priority.toLowerCase(),
      user.id,
      attachmentName,
      attachmentPath
    );
    const ticketId = result.lastInsertRowid;

    // Log in status history
    const insertHistory = db.prepare(`
      INSERT INTO status_history (ticket_id, status, changed_by, comment)
      VALUES (?, 'Pending', ?, 'Ticket submitted.')
    `);
    insertHistory.run(ticketId, user.id);

    return NextResponse.json({
      success: true,
      ticketId
    });
  } catch (error) {
    console.error('Submit ticket error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
