const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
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

app.get('/', (req, res) => {
  res.json({ message: 'Attendance API is running' });
});

/* ---------------- Attendance APIs ---------------- */

app.post('/attendance', async (req, res) => {
  try {
    const {
      employee_name,
      employee_email,
      attendance_date,
      hours_worked,
      notes,
    } = req.body;

    if (!employee_name || !attendance_date || hours_worked === undefined) {
      return res.status(400).json({
        success: false,
        message: 'employee_name, attendance_date, and hours_worked are required',
      });
    }

    const parsedHours = Number(hours_worked);

    if (Number.isNaN(parsedHours) || parsedHours <= 0 || parsedHours > 24) {
      return res.status(400).json({
        success: false,
        message: 'hours_worked must be a valid number between 0 and 24',
      });
    }

    const { data, error } = await supabase
      .from('attendance')
      .insert([
        {
          employee_name,
          employee_email,
          attendance_date,
          hours_worked: parsedHours,
          notes,
        },
      ])
      .select();

    if (error) {
      console.error('Supabase insert error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Attendance saved successfully',
      data,
    });
  } catch (err) {
    console.error('Server error in POST /attendance:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

app.get('/attendance', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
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
    console.error('Server error in GET /attendance:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* ---------------- Profile APIs ---------------- */

/* Get profile by email */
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
      .from('profiles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('Supabase profile fetch error:', error);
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
    console.error('Server error in GET /profile:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

/* Create or update profile */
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
      .from('profiles')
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
        { onConflict: 'email' }
      )
      .select();

    if (error) {
      console.error('Supabase profile upsert error:', error);
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile saved successfully',
      data,
    });
  } catch (err) {
    console.error('Server error in POST /profile:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});