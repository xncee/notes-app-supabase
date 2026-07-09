import { Link } from 'react-router-dom';
import { Button } from './ui/button';

export default function AuthButtons() {
    return (
        <>
            <Button
                size="sm"
                variant={'outline'}
                render={() => <Link to="/login">Sign in</Link>}
            />
            <Button
                size="sm"
                variant={'default'}
                render={() => <Link to="/signup">Sign up</Link>}
            />
        </>
    );
}
