import { PrismaClient } from "@prisma/client/edge";
import { withAccelerate } from "@prisma/extension-accelerate";
import { Hono } from "hono";
import prismaConfig from "../prisma.config";
import { verify } from "hono/jwt";
import { createBlogInput, updateBlogInput } from "@juvel/notcommon";

export const blogRouter = new Hono<{
    Bindings:{
        DATABASE_URL:string
        JWT_SECRET: string
    },
    Variables:{
        userId:string
    }
}>()

blogRouter.use("/*",async (c, next)=>{
    const authHeader = c.req.header("Authorization") || "";
    try{
        const user = await verify(authHeader,c.env.JWT_SECRET,{alg:"HS256"})
        if (user){
            c.set("userId",String(user.id))
            await next()
        } else{
            c.status(403)
            return c.json({
                message:"You are not logged in"
              })
            }
    } catch(e){
        c.status(403)
        return c.json({
            message: "You are not logged in "
        })
    }
} )

blogRouter.post("/", async(c)=>{
    const prisma = new PrismaClient({
        accelerateUrl : c.env.DATABASE_URL
    }).$extends(withAccelerate())
    const body = await c.req.json()
    const success= createBlogInput.safeParse(body)
    if (!success){
        c.status(411)
        return c.json({
            message:"Invalid inputs"
        })
    } 
    const autherId = c.get("userId")
    const blog = await prisma.post.create({
        data:{
            title: body.title,
            content : body.content,
            autherId: autherId 
        }
    })
    return c.json({
        id:blog.id
    })
})
blogRouter.put("/",async (c)=>{
    const prisma = new PrismaClient({
        accelerateUrl: c.env.DATABASE_URL
    }).$extends(withAccelerate())
    const body = await c.req.json()
    const success = updateBlogInput.safeParse(body)
    if (!success){
        c.status(411)
        return c.json({
            message:"Invalid inputs"
        })
    }
    const blog = await prisma.post.update({
        where:{
            id:body.id
        },
        data:{
            title: body.title,
            content: body.content
        }
    })
    return c.json({
        id:blog.id
    })
})

blogRouter.get("/bulk", async (c)=>{
    const prisma = new PrismaClient({
        accelerateUrl:c.env.DATABASE_URL
    }).$extends(withAccelerate())
    
    const blogs = await prisma.post.findMany()
    return c.json({
        blogs
    } as any)
})


blogRouter.get("/:id ",async (c)=>{
    const prisma = new PrismaClient({
        accelerateUrl: c.env.DATABASE_URL
    }).$extends(withAccelerate())
    const id =  c.req.param("id")
    try{
        const blog = await prisma.post.findFirst({
            where:{
                id: id
            }
        })
        return c.json({
            blog
        })
    } catch(e){
        c.status(411)
        return c.json({
            message: "Error while loading blogs"
        })
    }
})
