"use client"
import { useUser } from '@/app/provider';
import { Button } from '@/components/ui/button';
import { Camera, Video } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { supabase } from '@/services/superbaseClient'
import InterviewCard from './InterviewCard';
import { toast } from 'sonner';

function LatestInterviews() {
    const [interviewList, setInterviewList] = useState([]);
    const { user } = useUser()

    useEffect(() => {
        user && GetInterviewList();
    }, [user])

    const GetInterviewList = async () => {

        let { data: Interviews, error } = await supabase
            .from('Interviews')
            .select('*')
            .eq('userEmail', user?.email)
            .order('id', { ascending: false })
            .limit(6)
        console.log(Interviews);
        setInterviewList(Interviews);
    }



    return (
        <div className='my-5 '>
            <h2 className='font-bold text-2xl'>Previously Created Interviews</h2>
            {interviewList?.length == 0 &&
                <div className='flex flex-col gap-3 items-center p-8 rounded-2xl bg-[#1D1D1D] justify-between mt-5'>
                    <Video className='h-10 w-10 text-primary' />
                    <h2>You don't have any interview created!</h2>
                    <Button> + Create New Interview</Button>
                </div>
            }
            {interviewList &&
                <div className='grid grid-cols-2 mt-5 l xl:grid-cols-3 gap-5'>
                    {interviewList.map((interview, index) => (
                        <InterviewCard interview={interview} key={index} />
                    ))}
                </div>
            }
        </div>
    )
}

export default LatestInterviews