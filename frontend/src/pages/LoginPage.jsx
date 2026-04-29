import { SignIn } from '@clerk/clerk-react';
import PageTitle from '../components/common/PageTitle';

function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-100 px-4">
      <PageTitle title="Login" />
      <SignIn routing="hash" afterSignInUrl="/" />
    </div>
  );
}

export default LoginPage;
