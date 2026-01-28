import { PrismaClient } from '@prisma/client'
import { withAccelerate } from '@prisma/extension-accelerate'
import { Hono } from 'hono'
import { userRouter } from './user'
import { blogRouter } from './blog'

type CloudflareBindings = {
  DATABASE_URL: string
  DIRECT_DATABASE_URL: string
  JWT_SECRET: string
}

const app = new Hono<{ Bindings: CloudflareBindings }>()

app.route("/api/v1/user", userRouter)
app.route("/api/v1/blog", blogRouter)

export default app
