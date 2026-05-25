const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendLeaveRequestEmails = async ({
  leaveId,
  employeeName,
  employeeEmail,
  reason,
  fromDate,
  toDate,
  leaveType,
}) => {
  const approveLink = `${process.env.APP_BASE_URL}/leave/approve/${leaveId}`;
  const rejectLink = `${process.env.APP_BASE_URL}/leave/reject/${leaveId}`;

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: employeeEmail,
      subject: 'Leave request submitted',
      html: `
        <h3>Leave Request Submitted</h3>
        <p>Hello ${employeeName || 'Employee'},</p>
        <p>Your leave request has been submitted successfully.</p>
        <p><strong>Type:</strong> ${leaveType || 'Casual'}</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p><strong>From:</strong> ${fromDate}</p>
        <p><strong>To:</strong> ${toDate}</p>
        <p><strong>Status:</strong> Pending</p>
      `,
    });

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.HR_EMAIL,
      subject: 'New leave request pending approval',
      html: `
        <h3>New Leave Request</h3>
        <p><strong>Employee:</strong> ${employeeName}</p>
        <p><strong>Email:</strong> ${employeeEmail}</p>
        <p><strong>Type:</strong> ${leaveType || 'Casual'}</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p><strong>From:</strong> ${fromDate}</p>
        <p><strong>To:</strong> ${toDate}</p>
        <p><strong>Status:</strong> Pending</p>
        <p>
          <a href="${approveLink}" style="padding:10px 16px;background:#16a34a;color:#fff;text-decoration:none;border-radius:6px;">
            Approve
          </a>
        </p>
        <p>
          <a href="${rejectLink}" style="padding:10px 16px;background:#dc2626;color:#fff;text-decoration:none;border-radius:6px;">
            Reject
          </a>
        </p>
      `,
    });
  } catch (error) {
    console.error('Email send error:', error);
  }
};

app.get('/', (req, res) => {
  res.json({ message: 'Attendance API is running' });
});

app.get('/test-email', async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.HR_EMAIL,
      subject: 'SMTP test from attendance app',
      html: '<h3>Your SMTP setup is working</h3>',
    });

    res.send('Test email sent successfully');
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).send(error.message);
  }
});

app.get('/test-supabase', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Supabase test error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
        error,
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('Supabase test server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- DASHBOARD ---------------- */
app.get('/attendance/dashboard', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('employee_email', email)
      .order('attendance_date', { ascending: false });

    if (error) {
      console.error('Dashboard fetch error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    const allRecords = data || [];
    const todayRecord =
      allRecords.find(record => record.attendance_date === today) || null;

    const totalWorkingDays = allRecords.length;
    const actualPresentDays = allRecords.filter(
      record => !!record.check_in_time
    ).length;

    const recentActivity = allRecords.slice(0, 10);
    const dateTabs = allRecords.slice(0, 7).map(record => ({
      date: record.attendance_date,
    }));

    return res.json({
      success: true,
      data: {
        todayRecord,
        totalWorkingDays,
        actualPresentDays,
        recentActivity,
        dateTabs,
      },
    });
  } catch (err) {
    console.error('Dashboard server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- CHECK IN ---------------- */
app.post('/attendance/checkin', async (req, res) => {
  try {
    const { employee_name, employee_email } = req.body;

    if (!employee_name || !employee_email) {
      return res.status(400).json({
        success: false,
        message: 'employee_name and employee_email are required',
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();

    const { data: existingRecord, error: existingError } = await supabase
      .from('attendance')
      .select('*')
      .eq('employee_email', employee_email)
      .eq('attendance_date', today)
      .maybeSingle();

    if (existingError) {
      console.error('Check-in fetch error:', existingError);
      return res.status(500).json({
        success: false,
        message: existingError.message,
      });
    }

    if (existingRecord) {
      return res.status(400).json({
        success: false,
        message: 'Already checked in for today',
      });
    }

    const { data, error } = await supabase
      .from('attendance')
      .insert([
        {
          employee_name,
          employee_email,
          attendance_date: today,
          check_in_time: now,
          check_out_time: null,
          total_hours: null,
          hours_worked: null,
          status: 'Checked In',
        },
      ])
      .select();

    if (error) {
      console.error('Check-in insert error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      data,
    });
  } catch (err) {
    console.error('Check-in server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- CHECK OUT ---------------- */
app.post('/attendance/checkout', async (req, res) => {
  try {
    const { employee_email } = req.body;

    if (!employee_email) {
      return res.status(400).json({
        success: false,
        message: 'employee_email is required',
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();

    const { data: existingRecord, error: fetchError } = await supabase
      .from('attendance')
      .select('*')
      .eq('employee_email', employee_email)
      .eq('attendance_date', today)
      .maybeSingle();

    if (fetchError) {
      console.error('Check-out fetch error:', fetchError);
      return res.status(500).json({
        success: false,
        message: fetchError.message,
      });
    }

    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        message: 'No check-in found for today',
      });
    }

    if (existingRecord.check_out_time) {
      return res.status(400).json({
        success: false,
        message: 'Already checked out for today',
      });
    }

    const checkInTime = new Date(existingRecord.check_in_time);
    const differenceMs = now - checkInTime;
    const totalHours = Number((differenceMs / (1000 * 60 * 60)).toFixed(2));

    const { data, error } = await supabase
      .from('attendance')
      .update({
        check_out_time: now.toISOString(),
        total_hours: totalHours,
        hours_worked: totalHours,
        status: 'Completed',
      })
      .eq('id', existingRecord.id)
      .select();

    if (error) {
      console.error('Check-out update error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      message: 'Checked out successfully',
      data,
    });
  } catch (err) {
    console.error('Check-out server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- MANUAL ATTENDANCE ---------------- */
app.post('/attendance/manual', async (req, res) => {
  try {
    const {
      employee_name,
      employee_email,
      attendance_date,
      check_in_time,
      check_out_time,
      notes,
    } = req.body;

    if (
      !employee_name ||
      !employee_email ||
      !attendance_date ||
      !check_in_time ||
      !check_out_time
    ) {
      return res.status(400).json({
        success: false,
        message:
          'employee_name, employee_email, attendance_date, check_in_time and check_out_time are required',
      });
    }

    const checkIn = new Date(check_in_time);
    const checkOut = new Date(check_out_time);

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'check_out_time must be greater than check_in_time',
      });
    }

    const totalHours = Number(
      ((checkOut - checkIn) / (1000 * 60 * 60)).toFixed(2)
    );

    const { data, error } = await supabase
      .from('attendance')
      .upsert(
        [
          {
            employee_name,
            employee_email,
            attendance_date,
            check_in_time,
            check_out_time,
            total_hours: totalHours,
            hours_worked: totalHours,
            notes,
            status: 'Completed',
          },
        ],
        {
          onConflict: 'employee_email,attendance_date',
        }
      )
      .select();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      message: 'Manual attendance saved successfully',
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});
/* ---------------- PROFILE ---------------- */

app.get('/profile', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      data: data || null,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

app.post('/profile', async (req, res) => {
  try {
    const {
      email,
      first_name,
      last_name,
      phone_number,
      billing_address,
      mailing_address,
    } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(
        [
          {
            email,
            first_name,
            last_name,
            phone_number,
            billing_address,
            mailing_address,
            updated_at: new Date().toISOString(),
          },
        ],
        {
          onConflict: 'email',
        }
      )
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

app.get('/profile', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Profile fetch error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      data: data || {},
    });
  } catch (err) {
    console.error('Profile fetch server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

app.post('/profile', async (req, res) => {
  try {
    const {
      email,
      first_name,
      last_name,
      phone_number,
      billing_address,
      mailing_address,
    } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(
        [
          {
            email,
            first_name,
            last_name,
            phone_number,
            billing_address,
            mailing_address,
            updated_at: new Date().toISOString(),
          },
        ],
        {
          onConflict: 'email',
        }
      )
      .select()
      .single();

    if (error) {
      console.error('Profile save error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('Profile save server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- LEAVE REQUEST SUBMIT ---------------- */
app.post('/leave-request', async (req, res) => {
  try {
    const {
      employee_name,
      employee_email,
      reason,
      from_date,
      to_date,
      leave_type,
    } = req.body;

    if (!employee_email || !reason || !from_date || !to_date) {
      return res.status(400).json({
        success: false,
        message: 'employee_email, reason, from_date and to_date are required',
      });
    }

    const { data, error } = await supabase
      .from('leave_requests')
      .insert([
        {
          employee_name,
          employee_email,
          reason,
          from_date,
          to_date,
          leave_type: leave_type || 'Casual',
          status: 'Pending',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Leave request DB error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    await sendLeaveRequestEmails({
      leaveId: data.id,
      employeeName: employee_name,
      employeeEmail: employee_email,
      reason,
      fromDate: from_date,
      toDate: to_date,
      leaveType: leave_type || 'Casual',
    });

    return res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data,
    });
  } catch (err) {
    console.error('Leave request server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- LEAVE REQUEST LIST ---------------- */
app.get('/leave-request', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'email is required',
      });
    }

    const { data, error } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('employee_email', email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Leave list DB error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('Leave list server error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- APPROVE LEAVE ---------------- */
app.get('/leave/approve/:id', async (req, res) => {
  try {
    const leaveId = req.params.id;

    const { data, error } = await supabase
      .from('leave_requests')
      .update({
        status: 'Approved',
        updated_at: new Date().toISOString(),
      })
      .eq('id', leaveId)
      .select()
      .single();

    if (error) {
      console.error('Leave approve DB error:', error);
      return res.status(500).send(`<h2>Error: ${error.message}</h2>`);
    }

    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to: data.employee_email,
        subject: 'Leave request approved',
        html: `
          <h3>Leave Request Approved</h3>
          <p>Your <strong>${data.leave_type || 'Casual'}</strong> leave request from <strong>${data.from_date}</strong> to <strong>${data.to_date}</strong> has been approved.</p>
        `,
      });
    } catch (mailError) {
      console.error('Approval email error:', mailError);
    }

    return res.send(`
      <html>
        <body style="font-family: Arial; padding: 30px;">
          <h2 style="color: green;">Leave request approved successfully.</h2>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('Leave approve server error:', err);
    return res.status(500).send('<h2>Internal server error</h2>');
  }
});

/* ---------------- REJECT LEAVE ---------------- */
app.get('/leave/reject/:id', async (req, res) => {
  try {
    const leaveId = req.params.id;

    const { data, error } = await supabase
      .from('leave_requests')
      .update({
        status: 'Rejected',
        updated_at: new Date().toISOString(),
      })
      .eq('id', leaveId)
      .select()
      .single();

    if (error) {
      console.error('Leave reject DB error:', error);
      return res.status(500).send(`<h2>Error: ${error.message}</h2>`);
    }

    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to: data.employee_email,
        subject: 'Leave request rejected',
        html: `
          <h3>Leave Request Rejected</h3>
          <p>Your <strong>${data.leave_type || 'Casual'}</strong> leave request from <strong>${data.from_date}</strong> to <strong>${data.to_date}</strong> has been rejected.</p>
        `,
      });
    } catch (mailError) {
      console.error('Rejection email error:', mailError);
    }

    return res.send(`
      <html>
        <body style="font-family: Arial; padding: 30px;">
          <h2 style="color: red;">Leave request rejected successfully.</h2>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('Leave reject server error:', err);
    return res.status(500).send('<h2>Internal server error</h2>');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});