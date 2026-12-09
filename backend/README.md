# AniLover backend

NestJS REST API for authentication, pet listings, orders, employee applications, delivery assignment, and notifications.

The complete cross-role workflow is documented in the [activity diagram](../ACTIVITY_DIAGRAM.md).

## Setup

1. Copy `.env.example` to `.env` and replace `JWT_SECRET` and the admin credentials.
2. Start PostgreSQL: `docker compose up -d`.
3. Install packages: `npm install`.
4. Generate Prisma Client: `npm run prisma:generate`.
5. Create the database: `npm run prisma:migrate -- --name init`.
6. Create the first administrator: `npm run seed`.
7. Start the API: `npm run start:dev`.

The API runs at `http://localhost:3000/api`. Swagger documentation is at `http://localhost:3000/docs`.

## Roles

- `BUYER`: browse listings, place orders, and view personal orders.
- `SELLER`: create listings and manage incoming orders.
- `DELIVERY`: view and atomically claim available deliveries.
- `VERIFICATION`: review delivery-person applications.
- `ADMIN`: review verification applications and perform privileged status changes.

Public signup is intentionally restricted to `BUYER` and `SELLER`. Employee accounts are created only after an authorized reviewer approves an application. The approval response contains a one-time temporary password; connect an email provider before production and deliver that password through a secure channel.

## File uploads

The first API accepts stored file URLs for pet images, NID images, and CVs. Upload the files to private object storage (for example, S3 or Cloudinary with signed access) and send the resulting URLs. Do not expose NID document URLs publicly.
