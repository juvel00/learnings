import { Hono } from "hono";
import { PrismaClient } from "@prisma/client/edge";
import { withAccelerate, WithAccelerateOptions } from "@prisma/extension-accelerate";
import { sign } from "hono/jwt";
import { signupInput, signinInput} from "@juvel/notcommon"

export const userRouter= new Hono<{
    Bindings:{
        DATABASE_URL: string
        JWT_SECRET: string
    }
}>()

userRouter.post("/signup",async (c)=>{
    const prisma = new PrismaClient({
        accelerateUrl: c.env.DATABASE_URL,
    }).$extends(withAccelerate())
    const body = await c.req.json()
    const success = signupInput.safeParse(body)
    if(!success){
        c.status(411)
        return c.json({
            message: "Inputs are not correct"
        })
    }
    try {
        const user = await prisma.user.create({
            data:{
                email:body.email,
                name:body.name,
                password:body.password
            }
        })
        const token = await sign({id:user.id}, c.env.JWT_SECRET)
        return c.json({
            jwt:token
        })
        } catch(e){
            c.status(411)
            return c.json({
                message:"Invalid "
            })
        }
})

userRouter.post("/signin",async (c)=>{
    const prisma = new PrismaClient({
        accelerateUrl:c.env.DATABASE_URL
    }).$extends(withAccelerate())
    const body = await c.req.json()
    const success = signinInput.safeParse(body)
    if(!success){
        c.status(411)
        return c.json({
            message: "Invalid inputs "
        })
    }
    

    try{
        const user = await prisma.user.findUnique({
            where:{
                email:body.email,
                password: body.password
            }
        })
        if (!user){
            c.status(403)
            return c.json({
                message: "User not found"
            })
        }
        const token = await sign({id:user.id},c.env.JWT_SECRET)
        return c.json({
            jwt:token
        })
    } catch(e){}
    
})