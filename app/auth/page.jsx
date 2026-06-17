"use client"
import { Button } from '@/components/ui/button'
import { supabase } from '@/services/superbaseClient'
import Image from 'next/image'
import React from 'react'

function Login() {

    //used to Sign In with Google
    const signInWithGoogle = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${process.env.NEXT_PUBLIC_DASBORAD_URL}`
            }
        })
        if (error) {
            console.error("Error: ", error.message)
        }
    }

    return (
        <div className='flex flex-col items-center justify-center h-screen'>
            <div className='flex flex-col items-center border rounded-2xl p-8'>
                <Image src={'/logo.png'} alt='logo' width={100} height={100} className='w-[100px]' />

                <div className='flex items-center flex-col'>
                    <Image src={'/login.jpg'} alt='logo' height={400} width={600} className='w-[400px] h-[250px] rounded-2xl' />
                    <h2 className='text-2xl font-bold text-center mt-5'>Welcome to AiCruiter</h2>
                    <p className='text-gray-500 text-center'>Sign In With Google Authentication</p>
                    <Button className='w-full mt-6' onClick={signInWithGoogle} >Login with Google</Button>
                </div>
            </div>
        </div>
    )
}

export default Login