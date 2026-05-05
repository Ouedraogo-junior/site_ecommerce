<?php
// app/Http/Controllers/ProfileController.php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
// use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    public function update(Request $request): JsonResponse
    {
        // Log::info($request->all());
        $user = $request->user();

        $validated = $request->validate([
            'name'             => ['sometimes', 'string', 'max:255'],
            'email'            => ['sometimes', 'email', 'max:255', 'unique:users,email,' . $user->id],
            'current_password' => ['required_with:password', 'string'],
            'password'         => ['sometimes', 'confirmed', Password::defaults()],
        ]);

        if (isset($validated['password'])) {
            if (!Hash::check($validated['current_password'], $user->password)) {
                return response()->json([
                    'message' => 'Le mot de passe actuel est incorrect.',
                    'errors'  => ['current_password' => ['Le mot de passe actuel est incorrect.']],
                ], 422);
            }
        }

        // Ne toucher qu'aux champs présents dans la requête
        if (isset($validated['name']))     $user->name     = $validated['name'];
        if (isset($validated['email']))    $user->email    = $validated['email'];
        if (isset($validated['password'])) $user->password = $validated['password']; // hashé par le cast

        $user->save();

        return response()->json($user);
    }
}