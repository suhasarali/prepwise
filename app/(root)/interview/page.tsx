import React from 'react';
import { getCurrentUser } from '@/lib/actions/auth.action';
import InterviewPageClient from '@/components/InterviewPageClient';

const page = async () => {

  const user = await getCurrentUser();
  
  return (
    <>
        <h3>Interview Generation</h3>
        <InterviewPageClient userName={user?.name!} userId={user?.id} />
    </>
  );
};

export default page