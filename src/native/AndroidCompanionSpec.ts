/**
 * SHADOW NETWORK - NATIVE ANDROID COMPANION ARCHITECTURE SPECIFICATION
 * 
 * Target Language: Kotlin 1.9+
 * Minimum SDK: 26 (Android 8.0 Oreo)
 * Recommended SDK: 34 (Android 14)
 * Hardware Radios: Bluetooth Low Energy (BLE 5.0+), Wi-Fi Direct (802.11 Wi-Fi P2P), Google Nearby Connections
 */

export const ANDROID_KOTLIN_REFERENCE_SERVICE = `
package network.shadow.mesh

import android.app.Service
import android.bluetooth.*
import android.bluetooth.le.*
import android.content.Context
import android.content.Intent
import android.os.IBinder
import android.os.ParcelUuid
import android.util.Log
import java.nio.charset.StandardCharsets
import java.util.UUID

/**
 * Foreground Service running the autonomous store-and-forward mesh radio
 * even when the phone screen is locked or the browser is minimized.
 */
class ShadowMeshBleService : Service() {

    companion object {
        private const val TAG = "ShadowMeshBle"
        val SERVICE_UUID: UUID = UUID.fromString("0000FEAA-0000-1000-8000-00805F9B34FB")
        val CHARACTERISTIC_PACKET_UUID: UUID = UUID.fromString("00002A06-0000-1000-8000-00805F9B34FB")
        val CHARACTERISTIC_BEACON_UUID: UUID = UUID.fromString("00002A19-0000-1000-8000-00805F9B34FB")
    }

    private var bluetoothManager: BluetoothManager? = null
    private var bluetoothAdapter: BluetoothAdapter? = null
    private var bleAdvertiser: BluetoothLeAdvertiser? = null
    private var bleScanner: BluetoothLeScanner? = null
    private var gattServer: BluetoothGattServer? = null

    // Store-and-Forward packet cache
    private val seenPacketCache = HashSet<String>()
    private val pendingQueue = ArrayList<MeshPacket>()

    override fun onCreate() {
        super.onCreate()
        bluetoothManager = getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager
        bluetoothAdapter = bluetoothManager?.adapter

        setupGattServer()
        startBleAdvertising()
        startBleScanning()
        Log.i(TAG, "Shadow Network autonomous BLE background mesh service started.")
    }

    private fun setupGattServer() {
        gattServer = bluetoothManager?.openGattServer(this, object : BluetoothGattServerCallback() {
            override fun onCharacteristicWriteRequest(
                device: BluetoothDevice?,
                requestId: Int,
                characteristic: BluetoothGattCharacteristic?,
                preparedWrite: Boolean,
                responseNeeded: Boolean,
                offset: Int,
                value: ByteArray?
            ) {
                super.onCharacteristicWriteRequest(device, requestId, characteristic, preparedWrite, responseNeeded, offset, value)
                if (value != null) {
                    val rawJson = String(value, StandardCharsets.UTF_8)
                    handleIncomingRawPacket(rawJson, device?.address ?: "UNKNOWN")
                }
                if (responseNeeded) {
                    gattServer?.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, 0, null)
                }
            }
        })

        val service = BluetoothGattService(SERVICE_UUID, BluetoothGattService.SERVICE_TYPE_PRIMARY)
        val packetCharacteristic = BluetoothGattCharacteristic(
            CHARACTERISTIC_PACKET_UUID,
            BluetoothGattCharacteristic.PROPERTY_WRITE or BluetoothGattCharacteristic.PROPERTY_READ or BluetoothGattCharacteristic.PROPERTY_NOTIFY,
            BluetoothGattCharacteristic.PERMISSION_WRITE or BluetoothGattCharacteristic.PERMISSION_READ
        )
        service.addCharacteristic(packetCharacteristic)
        gattServer?.addService(service)
    }

    private fun startBleAdvertising() {
        bleAdvertiser = bluetoothAdapter?.bluetoothLeAdvertiser
        val settings = AdvertiseSettings.Builder()
            .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_BALANCED)
            .setConnectable(true)
            .setTimeout(0)
            .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
            .build()

        val data = AdvertiseData.Builder()
            .setIncludeDeviceName(false)
            .addServiceUuid(ParcelUuid(SERVICE_UUID))
            .build()

        bleAdvertiser?.startAdvertising(settings, data, object : AdvertiseCallback() {
            override fun onStartSuccess(settingsInEffect: AdvertiseSettings?) {
                Log.i(TAG, "BLE Mesh beacon advertising active.")
            }
            override fun onStartFailure(errorCode: Int) {
                Log.e(TAG, "BLE Advertising failed: $errorCode")
            }
        })
    }

    private fun startBleScanning() {
        bleScanner = bluetoothAdapter?.bluetoothLeScanner
        val filter = ScanFilter.Builder()
            .setServiceUuid(ParcelUuid(SERVICE_UUID))
            .build()
        val settings = ScanSettings.Builder()
            .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY)
            .build()

        bleScanner?.startScan(listOf(filter), settings, object : ScanCallback() {
            override fun onScanResult(callbackType: Int, result: ScanResult?) {
                result?.let {
                    Log.d(TAG, "Discovered Shadow Mesh Node: \${it.device.address} RSSI: \${it.rssi}")
                }
            }
        })
    }

    private fun handleIncomingRawPacket(jsonPayload: String, peerAddress: String) {
        // Parse JSON, verify TTL, check seenPacketCache
        // If not seen: log, forward to adjacent BLE connections & WebRTC companion socket
        Log.i(TAG, "Received Mesh Packet from $peerAddress: $jsonPayload")
    }

    override fun onBind(intent: Intent?): IBinder? = null
}

data class MeshPacket(
    val id: String,
    val type: String,
    val sourceId: String,
    val targetId: String,
    val timestamp: Long,
    val hopCount: Int,
    val maxHops: Int,
    val relayPath: List<String>,
    val payload: String
)
`;
