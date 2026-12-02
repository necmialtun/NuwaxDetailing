require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();

if (process.env.RENDER === 'true') app.set('trust proxy', 1);

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Cok fazla istek. Lutfen 15 dakika sonra tekrar deneyin.' }
});

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '16kb' }));

// API kontrolu
app.get('/', (req, res) => {
    res.send('NuWax Detailing API calisiyor!');
});

// Hizmetleri getir
app.get('/api/services', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM services WHERE is_active = true ORDER BY id'
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            error: 'Veritabani hatasi'
        });
    }
});

// Kullanici kaydi
app.post('/api/register', authLimiter, async (req, res) => {
    try {
        const { full_name, email, phone, password } = req.body || {};

        if (
            typeof full_name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !full_name.trim() ||
            full_name.length > 100 ||
            email.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72 ||
            (phone != null &&
                (typeof phone !== 'string' || phone.length > 20))
        ) {
            return res.status(400).json({
                error: 'Gecersiz veya eksik bilgiler'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, phone, password_hash, role)
            VALUES ($1, $2, $3, $4, 'customer')
            RETURNING id, full_name, email, phone, role`,
            [
                full_name.trim(),
                normalizedEmail,
                phone || null,
                passwordHash
            ]
        );

        res.status(201).json({
            message: 'Kayit basarili',
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Bu e-posta zaten kayitli'
            });
        }

        res.status(500).json({
            error: 'Kayit islemi basarisiz'
        });
    }
});

// Kullanici girisi
app.post('/api/login', authLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: 'Gecersiz bilgiler'
            });
        }

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({
                error: 'E-posta veya sifre hatali'
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: '2h'
            }
        );

        res.json({
            message: 'Giris basarili',
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            error: 'Giris islemi basarisiz'
        });
    }
});

// Sunucuyu baslat
function authenticate(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Giris yapmaniz gerekiyor'
        });
    }

    try {
        req.user = jwt.verify(
            header.split(' ')[1],
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        next();
    } catch (error) {
        res.status(401).json({
            error: 'Gecersiz veya suresi dolmus oturum'
        });
    }
}

app.get('/api/me', authenticate, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, email, phone, role
             FROM users WHERE id = $1`,
            [req.user.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: 'Kullanici bulunamadi'
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({
            error: 'Veritabani hatasi'
        });
    }
});
// Kullanicinin araclarini getir
app.get('/api/vehicles', authenticate, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, plate, brand, model, vehicle_type
             FROM vehicles
             WHERE user_id = $1
             ORDER BY id DESC`,
            [req.user.id]
        );

        res.json(result.rows);

    } catch (error) {
        res.status(500).json({
            error: 'Araclar getirilemedi'
        });
    }
});

// Yeni arac kaydet
app.post('/api/vehicles', authenticate, async (req, res) => {
    try {
        const { plate, brand, model, vehicle_type } = req.body || {};

        if (
            typeof plate !== 'string' ||
            typeof brand !== 'string' ||
            typeof model !== 'string' ||
            typeof vehicle_type !== 'string' ||
            !plate.trim() ||
            !brand.trim() ||
            !model.trim() ||
            plate.length > 20 ||
            brand.length > 50 ||
            model.length > 50 ||
            !['Otomobil', 'SUV', 'Hafif ticari'].includes(vehicle_type)
        ) {
            return res.status(400).json({
                error: 'Gecersiz veya eksik arac bilgileri'
            });
        }

        const normalizedPlate = plate
            .replace(/\s+/g, '')
            .toUpperCase();

        if (!/^[A-Z0-9]{3,20}$/.test(normalizedPlate)) {
            return res.status(400).json({
                error: 'Gecersiz plaka'
            });
        }

        const result = await pool.query(
            `INSERT INTO vehicles
             (user_id, plate, brand, model, vehicle_type)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, plate, brand, model, vehicle_type`,
            [
                req.user.id,
                normalizedPlate,
                brand.trim(),
                model.trim(),
                vehicle_type
            ]
        );

        res.status(201).json({
            message: 'Arac basariyla kaydedildi',
            vehicle: result.rows[0]
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Bu plaka zaten kayitli'
            });
        }

        res.status(500).json({
            error: 'Arac kaydedilemedi'
        });
    }
});
app.get('/api/appointments', authenticate, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        a.id,
        a.start_time,
        a.end_time,
        a.status,
        a.total_price,
        a.notes,
        s.name AS service_name,
        v.plate,
        v.brand,
        v.model
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      JOIN vehicles v ON a.vehicle_id = v.id
      WHERE a.user_id = $1
      ORDER BY a.start_time DESC
    `, [req.user.id]);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Randevular getirilemedi'
    });
  }
});
app.get('/api/availability', authenticate, async (req, res) => {
  try {
    const { date, service_id } = req.query;

    if (
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^\d+$/.test(String(service_id))
    ) {
      return res.status(400).json({
        error: 'Gecersiz tarih veya hizmet'
      });
    }

    const parsedDate = new Date(date + 'T00:00:00Z');

    if (
      isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        error: 'Gecersiz tarih'
      });
    }

    const result = await pool.query(`
      WITH slots AS (
        SELECT
          slot AS start_time,
          slot + s.duration_minutes * interval '1 minute'
            AS end_time
        FROM business_hours b
        CROSS JOIN services s
        CROSS JOIN LATERAL generate_series(
          ($1::date + b.opening_time)
            AT TIME ZONE 'Europe/Istanbul',
          (($1::date + b.closing_time)
            AT TIME ZONE 'Europe/Istanbul')
            - s.duration_minutes * interval '1 minute',
          interval '30 minutes'
        ) AS g(slot)
        WHERE b.day_of_week = EXTRACT(ISODOW FROM $1::date)
          AND b.is_closed = false
          AND s.id = $2
          AND s.is_active = true
      )
      SELECT
        start_time,
        end_time,
        to_char(
          start_time AT TIME ZONE 'Europe/Istanbul',
          'HH24:MI'
        ) AS time
      FROM slots
      WHERE start_time > NOW()
        AND NOT EXISTS (
          SELECT 1 FROM appointments a
          WHERE a.status <> 'cancelled'
            AND a.start_time < slots.end_time
            AND a.end_time > slots.start_time
        )
        AND NOT EXISTS (
          SELECT 1 FROM blocked_times b
          WHERE b.start_time < slots.end_time
            AND b.end_time > slots.start_time
        )
      ORDER BY start_time
    `, [date, service_id]);

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Musait saatler getirilemedi'
    });
  }
});
app.post('/api/appointments', authenticate, async (req, res) => {
  try {
    const { vehicle_id, service_id, start_time, notes } = req.body || {};

    if (
      !Number.isInteger(vehicle_id) ||
      !Number.isInteger(service_id) ||
      vehicle_id <= 0 ||
      service_id <= 0 ||
      typeof start_time !== 'string' ||
      !Number.isFinite(Date.parse(start_time)) ||
      !/(Z|[+-]\d{2}:\d{2})$/.test(start_time) ||
      (notes != null && (typeof notes !== 'string' || notes.length > 1000))
    ) {
      return res.status(400).json({
        error: 'Gecersiz randevu bilgileri'
      });
    }

    const result = await pool.query(`
      WITH candidate AS (
        SELECT
          v.id AS vehicle_id,
          s.id AS service_id,
          s.price,
          $4::timestamptz AS start_time,
          $4::timestamptz +
            s.duration_minutes * interval '1 minute'
            AS end_time
        FROM vehicles v
        CROSS JOIN services s
        WHERE v.id = $2
          AND v.user_id = $1
          AND s.id = $3
          AND s.is_active = true
      )
      INSERT INTO appointments (
        user_id,
        vehicle_id,
        service_id,
        start_time,
        end_time,
        status,
        total_price,
        is_reward,
        notes
      )
      SELECT
        $1,
        c.vehicle_id,
        c.service_id,
        c.start_time,
        c.end_time,
        'pending',
        c.price,
        false,
        $5
      FROM candidate c
      JOIN business_hours b
        ON b.day_of_week = EXTRACT(
          ISODOW FROM c.start_time AT TIME ZONE 'Europe/Istanbul'
        )
      WHERE b.is_closed = false
        AND b.capacity = 1
        AND c.start_time > NOW()
         AND c.start_time <= NOW() + interval '60 days'
        AND c.start_time >= (
          (c.start_time AT TIME ZONE 'Europe/Istanbul')::date
          + b.opening_time
        ) AT TIME ZONE 'Europe/Istanbul'
        AND c.end_time <= (
          (c.start_time AT TIME ZONE 'Europe/Istanbul')::date
          + b.closing_time
        ) AT TIME ZONE 'Europe/Istanbul'
        AND MOD(
          EXTRACT(EPOCH FROM (
            (c.start_time AT TIME ZONE 'Europe/Istanbul')::time
            - b.opening_time
          )), 1800
        ) = 0
        AND NOT EXISTS (
          SELECT 1 FROM blocked_times bt
          WHERE bt.start_time < c.end_time
            AND bt.end_time > c.start_time
        )
      RETURNING *
    `, [
      req.user.id,
      vehicle_id,
      service_id,
      start_time,
      notes || null
    ]);

    if (result.rows.length === 0) {
      return res.status(400).json({
        error: 'Arac, hizmet veya randevu saati uygun degil'
      });
    }

    res.status(201).json({
      message: 'Randevu basariyla olusturuldu',
      appointment: result.rows[0]
    });

  } catch (error) {
    if (error.code === '23P01') {
      return res.status(409).json({
        error: 'Bu saat dolu. Lutfen baska saat seciniz.'
      });
    }

    console.error(error);

    res.status(500).json({
      error: 'Randevu olusturulamadi'
    });
  }
});
app.patch('/api/appointments/:id/cancel', authenticate, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
      return res.status(400).json({
        error: 'Gecersiz randevu numarasi'
      });
    }

    const result = await pool.query(`
      UPDATE appointments
      SET status = 'cancelled'
      WHERE id = $1
        AND user_id = $2
        AND status IN ('pending', 'confirmed')
        AND start_time > NOW()
      RETURNING id, status
    `, [id, req.user.id]);

    if (result.rows.length === 0) {
      return res.status(400).json({
        error: 'Randevu bulunamadi veya iptal edilemez'
      });
    }

    res.json({
      message: 'Randevu basariyla iptal edildi',
      appointment: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Randevu iptal edilemedi'
    });
  }
});
// Yonetici yetkisini her istekte veritabanindan dogrula
async function requireAdmin(req, res, next) {
  try {
    const result = await pool.query('SELECT role FROM users WHERE id = $1', [req.user.id]);
    if (result.rows[0]?.role !== 'admin') {
      return res.status(403).json({error: 'Yonetici yetkisi gerekiyor'});
    }
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({error: 'Yetki kontrolu basarisiz'});
  }
}

app.get('/api/admin/appointments', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.start_time, a.end_time, a.status, a.total_price,
             a.notes, a.is_reward, u.full_name, u.phone,
             s.name AS service_name, v.plate, v.brand, v.model
      FROM appointments a
      JOIN users u ON u.id = a.user_id
      JOIN services s ON s.id = a.service_id
      JOIN vehicles v ON v.id = a.vehicle_id
      ORDER BY a.start_time DESC, a.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({error: 'Randevular getirilemedi'});
  }
});

// Randevu durumunu ve kazanilan puani tek atomik SQL islemiyle kaydet.
app.patch('/api/admin/appointments/:id/status', authenticate, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const status = req.body?.status;
  const allowed = { confirmed: ['pending'], in_progress: ['confirmed'], completed: ['in_progress'], cancelled: ['pending', 'confirmed'] };
  if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647 || typeof status !== 'string' || !Object.hasOwn(allowed, status)) {
    return res.status(400).json({error: 'Gecersiz randevu veya durum'});
  }
  try {
    const result = await pool.query(`
      WITH changed AS (
        UPDATE appointments SET status = $2
        WHERE id = $1 AND status = ANY($3::varchar[])
          AND (NOT is_reward OR $2 <> 'cancelled')
        RETURNING id, user_id, service_id, status, is_reward
      ), earned AS (
        INSERT INTO loyalty_transactions (user_id, appointment_id, points, transaction_type, description)
        SELECT c.user_id, c.id, s.loyalty_points, 'earn', s.name || ' hizmet puani'
        FROM changed c JOIN services s ON s.id = c.service_id
        WHERE c.status = 'completed' AND NOT c.is_reward AND s.loyalty_points > 0
        ON CONFLICT (appointment_id, transaction_type) DO NOTHING
        RETURNING points
      )
      SELECT changed.id, changed.status, COALESCE((SELECT SUM(points) FROM earned), 0)::integer AS points_earned
      FROM changed
    `, [id, status, allowed[status]]);
    if (!result.rows.length) return res.status(409).json({error: 'Randevu bulunamadi veya durum gecisi uygun degil'});
    res.json({message: 'Randevu guncellendi', appointment: result.rows[0]});
  } catch (error) {
    console.error(error);
    res.status(500).json({error: 'Randevu guncellenemedi'});
  }
});

app.get('/api/loyalty', authenticate, async (req, res) => {
  try {
    const result = await pool.query(`SELECT id, appointment_id, points, transaction_type, description, created_at
      FROM loyalty_transactions WHERE user_id = $1 ORDER BY created_at DESC, id DESC`, [req.user.id]);
    res.json({balance: result.rows.reduce((sum, row) => sum + Number(row.points), 0), transactions: result.rows});
  } catch (error) {
    console.error(error);
    res.status(500).json({error: 'Puan bilgileri getirilemedi'});
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 64
        ) {
            throw new Error('JWT_SECRET eksik veya yetersiz');
        }

        await pool.query('SELECT 1');

        console.log('PostgreSQL baglantisi basarili!');

        app.listen(PORT, process.env.HOST || '127.0.0.1', () => {
            console.log(`Sunucu calisiyor: http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Baglanti hatasi:', error.message);
        process.exit(1);
    }
}

startServer();