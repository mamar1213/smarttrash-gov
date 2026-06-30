<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title inertia>{{ config('app.name', 'SmartTrash Gov') }}</title>

        {{-- Favicon --}}
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/images/smarttrash-favicon-tile.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/images/smarttrash-app-icon-512.png">

        {{-- PWA / theme --}}
        <meta name="theme-color" content="#0B1322">
        <meta name="application-name" content="SmartTrash Gov">

        {{-- Open Graph --}}
        <meta property="og:title" content="SmartTrash Gov — Manajemen Sampah Kota Surabaya">
        <meta property="og:description" content="Platform digital pemantauan TPS dan pelaporan sampah Kota Surabaya.">
        <meta property="og:image" content="{{ asset('images/smarttrash-app-icon-512.png') }}">
        <meta property="og:type" content="website">

        @vite(['resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
