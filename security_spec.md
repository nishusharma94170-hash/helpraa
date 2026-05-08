# Security Specification for Helpra

## Data Invariants
1. A **User** document must be created with the same ID as the authenticated UID.
2. Users can only modify their own profile (except for the `role` field).
3. **Mechanics** are read-only for standard users but can be modified by Admins or by the Mechanic themselves (if we link them).
4. **Bookings** must have a valid `userId` matching the requester's UID.
5. Standard users can only read their own bookings.
6. Mechanics can read bookings assigned to them.
7. Admins can read all bookings.
8. Only users can create bookings.
9. Mechanics can only update the `status` of bookings assigned to them.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: Attempt to create a user profile with a different UID.
   - Payload: `users/different_uid` { "username": "thief", "email": "thief@attacker.com", "role": "user" }
2. **Privilege Escalation**: Attempt to sign up as an admin.
   - Payload: `users/my_uid` { "username": "me", "email": "me@me.com", "role": "admin" }
3. **Ghost Update**: Attempt to update a user's role.
   - Payload: `users/my_uid` { "role": "admin" } (via partial update)
4. **Orphaned Booking**: Create a booking for a different user.
   - Payload: `bookings/new` { "userId": "victim_uid", ... }
5. **Junk ID Poisoning**: Create a booking with a massive ID.
   - Path: `bookings/very-long-id-over-128-characters...`
6. **Illegal State Shortcut**: Update a booking status from `pending` to `completed` directly (if logic requires `accepted` first).
7. **Cross-Booking Snooping**: Read a callback list of bookings belonging to someone else.
8. **Admin Simulation**: Write to `admins/my_uid` to grant self-admin access.
9. **PII Leakage**: Authenticated user trying to list all emails in `users` collection.
10. **Shadow Field Injection**: Adding an `isVerified: true` field to a mechanic profile.
11. **Timestamp Forgery**: Providing a client-side timestamp for `createdAt`.
12. **Status Lock Bypass**: Updating a `completed` booking.

## Test Runner: firestore.rules.test.ts
(This will be implemented if local testing is required, but for now I'll focus on the rules).
