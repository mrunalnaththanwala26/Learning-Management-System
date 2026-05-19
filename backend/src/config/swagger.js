import { env } from './env.js';

const maxUploadMb = Math.round(env.maxUploadBytes / (1024 * 1024));

/** OpenAPI 3 document for Swagger UI — mirrors routes under `/api` (plus `/health`). */
export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'MERN LMS API',
    version: '1.0.0',
    description: [
      'JWT + RBAC LMS API (**ADMIN**, **INSTRUCTOR**, **LEARNER**).',
      '',
      '1. **Authenticate:** `POST /api/auth/login` → copy `token` from response.',
      `2. **Authorize:** click **Authorize**, enter \`Bearer <your_token>\`.`,
      `3. Chapter uploads: multipart field \`file\`, query \`kind\` = PDF | DOC | VIDEO | SCORM. Max **${maxUploadMb} MB** per file (see \`MAX_UPLOAD_BYTES\`).`,
    ].join('\n'),
  },
  servers: [{ url: `http://localhost:${env.port}`, description: 'API origin (adjust host/port when deploying)' }],
  tags: [
    { name: 'Health' },
    { name: 'Auth', description: 'Login, password reset, session' },
    {
      name: 'Users',
      description: 'List: ADMIN + INSTRUCTOR (learners only). Mutations: ADMIN only.',
    },
    {
      name: 'Courses',
      description: 'Listing rules vary by role (see controllers). Approvals & status: ADMIN.',
    },
    {
      name: 'Chapters',
      description:
        'Chapters + attachments. Upload: ADMIN/INSTRUCTOR. Download: anyone with chapter access.',
    },
    { name: 'Enrollments', description: 'Enrollments and learner progress' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    parameters: {
      ObjectId: {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
      },
      CourseId: {
        name: 'courseId',
        in: 'path',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
      },
      ChapterId: {
        name: 'chapterId',
        in: 'path',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
      },
      FileId: {
        name: 'fileId',
        in: 'path',
        required: true,
        schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
      },
    },
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      ForgotPasswordRequest: {
        type: 'object',
        required: ['email'],
        properties: { email: { type: 'string', format: 'email' } },
      },
      ResetPasswordRequest: {
        type: 'object',
        required: ['token', 'password'],
        properties: {
          token: { type: 'string', description: 'Raw token from email link' },
          password: { type: 'string', minLength: 8 },
        },
      },
      CreateUserRequest: {
        type: 'object',
        required: ['name', 'email', 'role'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: {
            type: 'string',
            minLength: 8,
            description: 'Optional; omit to email a set-password link',
          },
          role: { type: 'string', enum: ['INSTRUCTOR', 'LEARNER'] },
        },
      },
      UpdateUserRequest: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          role: { type: 'string', enum: ['INSTRUCTOR', 'LEARNER'] },
        },
      },
      CreateCourseRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          createdBy: {
            type: 'string',
            description: 'Instructor ObjectId — required when caller is ADMIN',
          },
          approvalStatus: { type: 'string', enum: ['PENDING', 'APPROVED'] },
          activeStatus: { type: 'string', enum: ['ACTIVE', 'DEACTIVE'] },
        },
      },
      UpdateCourseRequest: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          approvalStatus: { type: 'string', enum: ['PENDING', 'APPROVED'] },
          activeStatus: { type: 'string', enum: ['ACTIVE', 'DEACTIVE'] },
        },
      },
      ActiveStatusBody: {
        type: 'object',
        required: ['activeStatus'],
        properties: {
          activeStatus: { type: 'string', enum: ['ACTIVE', 'DEACTIVE'] },
        },
      },
      CreateChapterRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          content: { type: 'string', description: 'Chapter description / body text' },
        },
      },
      UpdateChapterRequest: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
        },
      },
      CreateEnrollmentRequest: {
        type: 'object',
        required: ['learnerId', 'courseId'],
        properties: {
          learnerId: { type: 'string' },
          courseId: { type: 'string' },
        },
      },
      UpdateProgressRequest: {
        type: 'object',
        required: ['chapterId', 'status'],
        properties: {
          chapterId: { type: 'string' },
          status: { type: 'string', enum: ['PENDING', 'IN_PROGRESS', 'COMPLETE'] },
        },
      },
      SuccessEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: {},
          message: { type: 'string' },
          pagination: { type: 'object' },
        },
      },
      ErrorEnvelope: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          details: { type: 'array', items: {} },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Liveness check',
        security: [],
        responses: {
          200: {
            description: 'OK',
            content: {
              'application/json': {
                schema: { type: 'object', properties: { ok: { type: 'boolean' } } },
              },
            },
          },
        },
      },
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        description:
          'Per client IP: after **3** failed attempts, further logins are blocked for **15 minutes** (configurable). Response **429** includes **Retry-After** (seconds).',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } },
          },
        },
        responses: {
          200: {
            description: 'JWT + user',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/SuccessEnvelope' } },
            },
          },
          401: { description: 'Invalid credentials (failure counted toward lockout)' },
          429: {
            description: 'Too many failed attempts — temporary lockout',
            headers: {
              'Retry-After': {
                schema: { type: 'integer' },
                description: 'Seconds until login is allowed again',
              },
            },
          },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request password reset email',
        description:
          'Rate limited per IP (default **5** requests per **1 hour**). Uses standard **RateLimit-\\*** response headers.',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ForgotPasswordRequest' },
            },
          },
        },
        responses: {
          200: { description: 'Generic success (anti-enumeration)' },
          429: { description: 'Too many reset requests from this IP' },
          502: { description: 'Email not configured / send failed' },
        },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Set password (invite or forgot-password token)',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ResetPasswordRequest' },
            },
          },
        },
        responses: {
          200: { description: 'Password updated' },
          400: { description: 'Invalid or expired token' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Current user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'User document' },
          401: { description: 'Unauthorized' },
        },
      },
    },

    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'List users (paginated)',
        description: 'ADMIN: optional `role` filter. INSTRUCTOR: only **LEARNER** accounts.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
          {
            in: 'query',
            name: 'role',
            schema: { type: 'string', enum: ['ADMIN', 'INSTRUCTOR', 'LEARNER'] },
          },
        ],
        responses: {
          200: { description: 'Users + pagination' },
          403: { description: 'Forbidden' },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create instructor or learner',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateUserRequest' } },
          },
        },
        responses: {
          201: { description: 'Created + optional invitation message' },
          403: { description: 'ADMIN only' },
          409: { description: 'Email exists' },
          502: { description: 'Invitation email failed' },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by id',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 200: { description: 'User' }, 403: {}, 404: {} },
      },
      patch: {
        tags: ['Users'],
        summary: 'Update user',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        requestBody: {
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UpdateUserRequest' } },
          },
        },
        responses: { 200: {}, 403: {}, 404: {} },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete user',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 204: { description: 'Deleted' }, 400: {}, 403: {}, 404: {} },
      },
    },

    '/api/courses': {
      get: {
        tags: ['Courses'],
        summary: 'List courses',
        description:
          'ADMIN: optional `approvalStatus`, `activeStatus`. INSTRUCTOR: own courses. LEARNER: enrolled approved+active.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1 } },
          { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          {
            in: 'query',
            name: 'approvalStatus',
            schema: { type: 'string', enum: ['PENDING', 'APPROVED'] },
          },
          {
            in: 'query',
            name: 'activeStatus',
            schema: { type: 'string', enum: ['ACTIVE', 'DEACTIVE'] },
          },
        ],
        responses: { 200: { description: 'Courses + pagination' } },
      },
      post: {
        tags: ['Courses'],
        summary: 'Create course',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateCourseRequest' } },
          },
        },
        responses: { 201: {}, 400: {}, 403: {} },
      },
    },
    '/api/courses/{id}': {
      get: {
        tags: ['Courses'],
        summary: 'Get course',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 200: {}, 403: {}, 404: {} },
      },
      patch: {
        tags: ['Courses'],
        summary: 'Update course',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        requestBody: {
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UpdateCourseRequest' } },
          },
        },
        responses: { 200: {}, 403: {}, 404: {} },
      },
      delete: {
        tags: ['Courses'],
        summary: 'Delete course (and related chapters/enrollments)',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 204: {}, 403: {}, 404: {} },
      },
    },
    '/api/courses/{id}/approve': {
      patch: {
        tags: ['Courses'],
        summary: 'Approve course (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 200: {}, 403: {}, 404: {} },
      },
    },
    '/api/courses/{id}/active-status': {
      patch: {
        tags: ['Courses'],
        summary: 'Set active / deactive (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ActiveStatusBody' },
            },
          },
        },
        responses: { 200: {}, 403: {}, 404: {} },
      },
    },

    '/api/courses/{courseId}/chapters': {
      get: {
        tags: ['Chapters'],
        summary: 'List chapters for course',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/CourseId' }],
        responses: { 200: { description: 'Chapters (includes attachments metadata)' }, 403: {}, 404: {} },
      },
      post: {
        tags: ['Chapters'],
        summary: 'Create chapter',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/CourseId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateChapterRequest' },
            },
          },
        },
        responses: { 201: {}, 403: {}, 404: {} },
      },
    },
    '/api/chapters/{id}': {
      patch: {
        tags: ['Chapters'],
        summary: 'Update chapter',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateChapterRequest' },
            },
          },
        },
        responses: { 200: {}, 403: {}, 404: {} },
      },
      delete: {
        tags: ['Chapters'],
        summary: 'Delete chapter',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 204: {}, 403: {}, 404: {} },
      },
    },
    '/api/chapters/{chapterId}/files': {
      post: {
        tags: ['Chapters'],
        summary: 'Upload chapter attachment',
        description: [
          '**multipart/form-data** with field name **`file`**.',
          'Query **`kind`**: `PDF` | `DOC` | `VIDEO` | `SCORM`.',
          'Extensions: pdf; doc, docx; mp4, webm, mov, mkv; zip (SCORM).',
          `Max size: **${maxUploadMb} MB** per request.`,
        ].join(' '),
        security: [{ bearerAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/ChapterId' },
          {
            in: 'query',
            name: 'kind',
            required: true,
            schema: { type: 'string', enum: ['PDF', 'DOC', 'VIDEO', 'SCORM'] },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  file: { type: 'string', format: 'binary', description: 'Attachment bytes' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Attachment metadata' },
          400: { description: 'Validation / MIME / extension' },
          403: {},
          413: { description: 'File exceeds MAX_UPLOAD_BYTES' },
          502: {},
        },
      },
    },
    '/api/chapters/{chapterId}/files/{fileId}': {
      delete: {
        tags: ['Chapters'],
        summary: 'Remove attachment',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ChapterId' }, { $ref: '#/components/parameters/FileId' }],
        responses: { 204: {}, 403: {}, 404: {} },
      },
    },
    '/api/chapters/{chapterId}/files/{fileId}/download': {
      get: {
        tags: ['Chapters'],
        summary: 'Download attachment',
        description: 'Learner (enrolled), instructor (owner), or admin.',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ChapterId' }, { $ref: '#/components/parameters/FileId' }],
        responses: {
          200: {
            description: 'File stream',
            content: {
              'application/octet-stream': { schema: { type: 'string', format: 'binary' } },
              'application/pdf': {},
              'video/*': {},
            },
          },
          403: {},
          404: {},
        },
      },
    },

    '/api/enrollments': {
      get: {
        tags: ['Enrollments'],
        summary: 'List enrollments',
        security: [{ bearerAuth: [] }],
        parameters: [
          { in: 'query', name: 'page', schema: { type: 'integer' } },
          { in: 'query', name: 'limit', schema: { type: 'integer' } },
          { in: 'query', name: 'courseId', schema: { type: 'string' } },
          { in: 'query', name: 'learnerId', schema: { type: 'string' } },
        ],
        responses: { 200: {} },
      },
      post: {
        tags: ['Enrollments'],
        summary: 'Create enrollment',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateEnrollmentRequest' },
            },
          },
        },
        responses: { 201: {}, 400: {}, 403: {}, 409: {} },
      },
    },
    '/api/enrollments/{id}': {
      get: {
        tags: ['Enrollments'],
        summary: 'Get enrollment',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        responses: { 200: {}, 403: {}, 404: {} },
      },
    },
    '/api/enrollments/{id}/progress': {
      patch: {
        tags: ['Enrollments'],
        summary: 'Update chapter progress',
        description: '**LEARNER** only (own enrollment).',
        security: [{ bearerAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ObjectId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateProgressRequest' },
            },
          },
        },
        responses: { 200: {}, 400: {}, 403: {}, 404: {} },
      },
    },
  },
};
