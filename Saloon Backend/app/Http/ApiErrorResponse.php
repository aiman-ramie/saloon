<?php

namespace App\Http;

use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Provides consistent, safe JSON errors for API clients and their form fields. */
class ApiErrorResponse
{
    public static function format(Response $response, Request $request): Response
    {
        $status = $response->getStatusCode();
        if (! $request->is('api/*') || $status < 400) {
            return $response;
        }

        $original = json_decode($response->getContent() ?: '', true);
        $original = is_array($original) ? $original : [];
        [$code, $message] = match ($status) {
            400 => ['BAD_REQUEST', 'The request could not be processed. Check the submitted information.'],
            401 => ['UNAUTHENTICATED', 'Please sign in to continue.'],
            403 => ['FORBIDDEN', 'You do not have permission to perform this action.'],
            404 => ['NOT_FOUND', 'The requested record or page could not be found.'],
            405 => ['METHOD_NOT_ALLOWED', 'This request method is not supported for the selected endpoint.'],
            409 => ['CONFLICT', ($original['message'] ?? '') ?: 'This action conflicts with the current record. Refresh and try again.'],
            419 => ['SESSION_EXPIRED', 'Your session has expired. Refresh the page and sign in again if prompted.'],
            422 => ['VALIDATION_FAILED', ! empty($original['errors']) ? 'Please correct the highlighted fields and try again.' : ($original['message'] ?? 'Review the submitted information and try again.')],
            429 => ['TOO_MANY_REQUESTS', 'Too many attempts. Wait a moment and try again.'],
            default => $status >= 500
                ? ['SERVER_ERROR', 'We could not complete the request. Please try again later.']
                : ['REQUEST_FAILED', 'The request could not be completed.'],
        };

        $body = ['success' => false, 'code' => $code, 'message' => $message];
        foreach ($status < 500 ? ['errors', 'data'] : [] as $field) {
            if (array_key_exists($field, $original)) {
                $body[$field] = $original[$field];
            }
        }
        $response->setContent(json_encode($body, JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR));
        $response->headers->set('Content-Type', 'application/json');
        $response->headers->remove('Content-Length');

        return $response;
    }
}
