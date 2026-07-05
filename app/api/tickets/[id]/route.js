import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const ticketId = parseInt(id, 10);

    // Retrieve ticket details
    const ticket = db.prepare(`
      SELECT t.*, u1.name as submitter_name, u2.name as assignee_name
      FROM tickets t
      LEFT JOIN users u1 ON t.submitted_by = u1.id
      LEFT JOIN users u2 ON t.assigned_to = u2.id
      WHERE t.id = ?
    `).get(ticketId);

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    // Access control check
    if (user.role === 'user' && ticket.submitted_by !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (user.role === 'staff' && ticket.assigned_to !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Retrieve status history
    const history = db.prepare(`
      SELECT h.*, u.name as changed_by_name, u.role as changed_by_role
      FROM status_history h
      JOIN users u ON h.changed_by = u.id
      WHERE h.ticket_id = ?
      ORDER BY h.changed_at ASC
    `).all(ticketId);

    return NextResponse.json({ ticket, history });
  } catch (error) {
    console.error('Fetch ticket detail error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const ticketId = parseInt(id, 10);

    const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    const body = await request.json();
    const { assigned_to, status, comment } = body;

    // Transaction for atomic update
    const updateTransaction = db.transaction(() => {
      // 1. Admin Assigning Staff
      if (assigned_to !== undefined) {
        if (user.role !== 'admin') {
          throw new Error('FORBIDDEN_ASSIGN');
        }

        // Verify staff exists and is indeed a staff member
        let staffName = 'Unassigned';
        if (assigned_to !== null) {
          const staffUser = db.prepare('SELECT name, role FROM users WHERE id = ?').get(assigned_to);
          if (!staffUser || staffUser.role !== 'staff') {
            throw new Error('INVALID_STAFF');
          }
          staffName = staffUser.name;
        }

        db.prepare('UPDATE tickets SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(assigned_to, ticketId);

        db.prepare(`
          INSERT INTO status_history (ticket_id, status, changed_by, comment)
          VALUES (?, ?, ?, ?)
        `).run(ticketId, ticket.status, user.id, `Ticket assigned to ${staffName}.`);
      }

      // 2. Staff/Admin updating Status
      if (status !== undefined) {
        if (user.role !== 'admin' && user.role !== 'staff') {
          throw new Error('FORBIDDEN_STATUS');
        }

        // If staff, verify they are assigned to this ticket
        if (user.role === 'staff' && ticket.assigned_to !== user.id) {
          throw new Error('FORBIDDEN_STATUS_STAFF');
        }

        if (!['Pending', 'In Progress', 'Resolved'].includes(status)) {
          throw new Error('INVALID_STATUS');
        }

        db.prepare('UPDATE tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(status, ticketId);

        db.prepare(`
          INSERT INTO status_history (ticket_id, status, changed_by, comment)
          VALUES (?, ?, ?, ?)
        `).run(ticketId, status, user.id, comment || `Status updated to ${status}.`);
      }
    });

    try {
      updateTransaction();
      return NextResponse.json({ success: true });
    } catch (txError) {
      if (txError.message === 'FORBIDDEN_ASSIGN' || txError.message === 'FORBIDDEN_STATUS' || txError.message === 'FORBIDDEN_STATUS_STAFF') {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 });
      }
      if (txError.message === 'INVALID_STAFF' || txError.message === 'INVALID_STATUS') {
        return NextResponse.json({ error: 'Invalid update values' }, { status: 400 });
      }
      throw txError;
    }

  } catch (error) {
    console.error('Update ticket error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
