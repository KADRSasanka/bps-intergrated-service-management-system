<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\HasApiTokens;

/**
 * Maps the User_Account table. Uses the default connection (sqlsrv_auth).
 */
class UserAccount extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'User_Account';
    protected $primaryKey = 'user_id';
    public $timestamps = false;

    protected $rememberTokenName = '';   // no remember_token column in User_Account

    protected $fillable = ['username', 'password_hash', 'role', 'designation', 'is_active'];
    protected $hidden = ['password_hash'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function getAuthPasswordName(): string
    {
        return 'password_hash';
    }

    /** Customer profile id for Customer users, null for staff. */
    public function customerId(): ?int
    {
        if ($this->role !== 'Customer') {
            return null;
        }

        $id = DB::table('Customer')->where('user_id', $this->user_id)->value('customer_id');

        return $id === null ? null : (int) $id;
    }
}
