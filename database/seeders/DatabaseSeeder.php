<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            TpsStationSeeder::class,
            WasteReportSeeder::class,
            RouteSeeder::class,
            PaymentChannelSeeder::class,
            InvoiceSeeder::class,
        ]);
    }
}
