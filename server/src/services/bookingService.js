import { AppError } from "../errors/AppError.js";
import { ERROR_CODES } from "../errors/errorCodes.js";

import pool from "../../database/pool.js";


import {
    createBooking as insertBooking,
    findBookings,
    findBookingById,
    findBookingConflict,
    updateBookingStatus as updateBookingStatusRepo,
    cancelBooking as cancelBookingRepo
} from "../repositories/bookingRepo.js";

import { findResourceById } from "../repositories/resourceRepo.js";

import { findUserById } from "../repositories/userRepo.js";

import {
    createAuditLog,
} from "../repositories/auditRepo.js";


export async function getAllBookings({ limit, offset, status,
    resourceName, start, end }) {

    let message = null;

    if ((start && !end) || (!start && end)) {
        message = "Your time interval has a missing bound, establish a complete one";
    }

    const result = await findBookings({
        limit, offset, status,
        resourceName, start, end
    });

    return {
        ...result,
        message
    };
}

export async function getMyBookings({ userId, limit, offset, status,
    resourceName, start, end }) {

    const user = await findUserById(userId);
    let message = null;

    if (user === null) {
        throw new AppError(
            "User not found.",
            404,
            ERROR_CODES.USER_NOT_FOUND
        );
    }

    if ((start && !end) || (!start && end)) {
        message = "Your time interval has a missing bound, establish a complete one";
    }

    const result = await findBookings({
        userId, limit, offset, status,
        resourceName, start, end
    });

    return {
        ...result,
        message
    };
}

export async function getBookingById(bookingId) {
    const booking = await findBookingById(bookingId);

    if (booking === null) {
        throw new AppError(
            "Booking not found.",
            404,
            ERROR_CODES.BOOKING_NOT_FOUND
        );
    }

    return booking;
}


export async function createBooking({
    userId,
    resourceId,
    startTime,
    endTime
}) {

    const user = await findUserById(userId);

    if (user === null) {
        throw new AppError(
            "User not found",
            404,
            ERROR_CODES.USER_NOT_FOUND,
        );
    }

    const resource = await findResourceById(resourceId);

    if (resource === null) {
        throw new AppError(
            "Resource not found.",
            404,
            ERROR_CODES.RESOURCE_NOT_FOUND
        );
    }

    const conflictExists = await hasBookingConflict({
        resourceId,
        startTime,
        endTime,
    });

    if (conflictExists) {
        throw new AppError(
            "The resource is already booked during the requested time.",
            409,
            ERROR_CODES.BOOKING_CONFLICT
        );
    }
    const status =
        user.role === "admin"
            ? "approved"
            : "pending";

    return insertBooking({
        userId,
        resourceId,
        startTime,
        endTime,
        status
    });

}

export async function updateBookingStatus({
    bookingId,
    status,
    adminId
}) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const existingBooking = await findBookingById(bookingId, client);

        if (existingBooking === null) {
            throw new AppError(
                "Booking not found.",
                404,
                ERROR_CODES.BOOKING_NOT_FOUND
            );
        }

        if (existingBooking.status !== "pending") {
            throw new AppError(
                "Only pending bookings that have not started can be approved or rejected.",
                409,
                ERROR_CODES.INVALID_BOOKING_STATUS_TRANSITION
            );
        }

        const updatedBooking = await updateBookingStatusRepo({
            bookingId,
            status,
            db: client
        });

        if (updatedBooking === null) {
            throw new AppError(
                "The booking has expired or its status changed. Refresh the list to see its current status.",
                409,
                ERROR_CODES.BOOKING_STATUS_CONFLICT
            );
        }

        const audit = await createAuditLog(
            {
                actorId: adminId,

                action: "booking_status_updated",

                subjectType: "bookings",
                subjectId: bookingId,

                oldValues: {
                    status: existingBooking.status,
                },

                newValues: {
                    status: updatedBooking.status,
                },
                client
            }
        );

        await client.query("COMMIT");

        return {
            booking: updatedBooking,
            audit
        }
    } catch (error) {
        await client.query("ROLLBACK");
        throw error
    } finally {
        client.release();
    }
}

export async function hasBookingConflict({
    resourceId,
    startTime,
    endTime,
}) {
    return findBookingConflict({
        resourceId,
        startTime,
        endTime,
    });
}

export async function cancelBooking(bookingId) {
    const existingBooking = await findBookingById(bookingId);

    if (existingBooking === null) {
        throw new AppError(
            "Booking not found.",
            404,
            ERROR_CODES.BOOKING_NOT_FOUND
        );
    }

    if (existingBooking.status === "cancelled") {
        throw new AppError(
            "Booking is already cancelled.",
            400,
            ERROR_CODES.BOOKING_VALIDATION_FAILED
        );
    }

    if (existingBooking.status === "expired") {
        throw new AppError(
            "An expired booking cannot be cancelled.",
            409,
            ERROR_CODES.INVALID_BOOKING_STATUS_TRANSITION
        );
    }

    if (existingBooking.status === "rejected") {
        throw new AppError(
            "Booking is already rejected.",
            400,
            ERROR_CODES.BOOKING_VALIDATION_FAILED
        );
    }
    const cancelledBooking = await cancelBookingRepo(bookingId);

    if (cancelledBooking === null) {
        throw new AppError(
            "The booking is no longer available to cancel.",
            409,
            ERROR_CODES.INVALID_BOOKING_STATUS_TRANSITION
        );
    }

    return cancelledBooking;
}
