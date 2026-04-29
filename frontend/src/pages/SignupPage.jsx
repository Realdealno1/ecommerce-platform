import { SignUp } from '@clerk/clerk-react';
import PageTitle from '../components/common/PageTitle';

function SignupPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100 px-4">
      <PageTitle title="Sign Up" />
      <SignUp routing="hash" afterSignUpUrl="/" />
    </div>
  );
}

export default SignupPage;
