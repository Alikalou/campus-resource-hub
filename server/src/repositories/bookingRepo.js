import pool from "../../database/pool.js";

const bookingStatus = `CASE
    WHEN bookings.status = 'pending' AND bookings.start_time <= statement_timestamp()
        THEN 'expired'
    ELSE bookings.status::text
END`;

export async function findBookings({
    userId,
    limit,
    offset,
    status,
    resourceName,
    start,
    end,
}) {
    const conditions = [];
    const values = [];

    if (userId) {
        values.push(userId);
        conditions.push(
            `bookings.user_id = $${values.length}`
        );
    }

    if (status) {
        values.push(status);
        conditions.push(
            `(${bookingStatus}) = $${values.length}`
        );
    }

    if (resourceName) {
        values.push(`%${resourceName}%`);
        conditions.push(
            `resources.name ILIKE $${values.length}`
        );
    }

    if (start && end) {
        values.push(start);
        const startParam = values.length;

        values.push(end);
        const endParam = values.length;

        conditions.push(`
            bookings.start_time < $${endParam}
            AND bookings.end_time > $${startParam}
        `);
    }

    const whereClause =
        conditions.length > 0
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

    const limitParam = values.length + 1;
    const offsetParam = values.length + 2;

    const result = await pool.query(
        `
            SELECT
                bookings.id,
                bookings.user_id,
                bookings.resource_id,
                bookings.start_time,
                bookings.end_time,
                ${bookingStatus} AS status,
                bookings.created_at,
                resources.name AS resource_name,
                resources.type AS resource_type,
                resources.location AS resource_location
            FROM bookings
            JOIN resources
                ON bookings.resource_id = resources.id
            ${whereClause}
            ORDER BY bookings.created_at DESC
            LIMIT $${limitParam}
            OFFSET $${offsetParam}
        `,
        [...values, limit, offset]
    );

    const count = await pool.query(
        `
            SELECT COUNT(*)::int AS total
            FROM bookings
            JOIN resources
                ON bookings.resource_id = resources.id
            ${whereClause}
        `,
        values
    );

    return {
        bookings: result.rows,
        total: count.rows[0].total,
    };
}

export async function findBookingConflict({
    resourceId,
    startTime,
    endTime,
}) {
    const result = await pool.query(
        `
            SELECT EXISTS (
                SELECT 1
                FROM bookings
                WHERE resource_id = $1
                  AND (status = 'approved' OR (status = 'pending' AND start_time > statement_timestamp()))
                  AND start_time < $3
                  AND end_time > $2
            ) AS has_conflict
        `,
        [
            resourceId,
            startTime,
            endTime,
        ]
    );

    return result.rows[0].has_conflict;
}

export async function findBookingById(bookingId, db = pool) {
    const result = await db.query(
        `
            SELECT *, ${bookingStatus} AS effective_status
            FROM bookings
            WHERE id = $1
        `,
        [bookingId]
    );

    if (result.rows.length === 0) return null;

    const { effective_status, ...booking } = result.rows[0];
    return { ...booking, status: effective_status };
}

export async function createBooking({
    userId,
    resourceId,
    startTime,
    endTime,
    status,
}) {
    if (status === "pending") {
        const result = await pool.query(
            `
            INSERT INTO bookings (
                user_id,
                resource_id,
                start_time,
                end_time
            )
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `,
            [
                userId,
                resourceId,
                startTime,
                endTime,
            ]
        );

        return result.rows[0];
    }

    const result = await pool.query(
        `
            INSERT INTO bookings (
                user_id,
                resource_id,
                start_time,
                end_time,
                status
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `,
        [
            userId,
            resourceId,
            startTime,
            endTime,
            status,
        ]
    );

    return result.rows[0];

}

export async function updateBookingStatus({
    bookingId,
    status,
    db = pool
}) {
    const result = await pool.query(
        `
            UPDATE bookings
            SET status = $1
            WHERE id = $2
              AND status = 'pending'
              AND start_time > clock_timestamp()
            RETURNING
                id,
                user_id,
                resource_id,
                start_time,
                end_time,
                status,
                created_at,
                updated_at
        `,
        [
            status,
            bookingId,
        ]
    );

    return result.rows[0] ?? null;
}

export async function cancelBooking(bookingId) {
    const result = await pool.query(
        `
            UPDATE bookings
            SET status = 'cancelled'
            WHERE id = $1
              AND (status <> 'pending' OR start_time > clock_timestamp())
            RETURNING
                id,
                user_id,
                resource_id,
                start_time,
                end_time,
                status,
                created_at,
                updated_at
        `,
        [bookingId]
    );

    return result.rows[0] ?? null;
}
