<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    /**
     * Redirect the user to Google's authentication page.
     */
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    /**
     * Handle Google's authentication response.
     */
    public function callback()
    {
        $googleUser = Socialite::driver('google')->user();

        $googleEmail = $googleUser->getEmail();
        $googleId = $googleUser->getId();

        // Ensure Google returned a verified email address.
        if (
            ! $googleEmail ||
            ! filter_var($googleEmail, FILTER_VALIDATE_EMAIL) ||
            ! ($googleUser->user['email_verified'] ?? false)
        ) {
            abort(403, 'Google did not provide a verified email address.');
        }

        // First, look for an account already linked to this Google ID.
        $user = User::where('google_id', $googleId)->first();

        // If none exists, look for an existing account with this email.
        if (! $user) {
            $user = User::where('email', $googleEmail)->first();
        }

        // Create a new account if the email does not exist.
        if (! $user) {
            $user = new User;

            $user->name = $googleUser->getName() ?: 'TaskFlow User';
            $user->email = $googleEmail;
            $user->password = bcrypt(Str::random(40));
            $user->google_id = $googleId;
            $user->email_verified_at = now();

            $user->save();
        } else {
            // Prevent linking an account already connected to another Google ID.
            if (
                $user->google_id &&
                $user->google_id !== $googleId
            ) {
                abort(403, 'This account is already linked to another Google account.');
            }

            // Link the Google account to the existing TaskFlow account.
            $user->google_id = $googleId;

            // Google has confirmed ownership of this email address.
            if (! $user->hasVerifiedEmail()) {
                $user->markEmailAsVerified();
            }

            $user->save();
        }

        // Sign the user into TaskFlow.
        Auth::login($user, true);

        request()->session()->regenerate();

        // Return the user to the React dashboard.
        return redirect('http://localhost:5173/');
    }
}
