# Content lock

The approved order is independent of source slide numbers. The source crosswalk is in [Content Traceability](CONTENT_TRACEABILITY.md). Sections total 2,160 seconds.

| Section | Speaker | Minutes |
| --- | --- | --- |
| Introduction and AI Cameras | Morsy | 6 |
| Raft-inspired Consensus | Ehab | 4 |
| Communication Protocols | Mark | 4 |
| Simulation | Abdallah | 5 |
| AI Dashboard and Triggering | Omar | 4 |
| Performance Evaluation | Morsy, Abdallah, Omar | 2 each |
| Hardware | Mahmoud | 5 |
| Future Work and Conclusion | Mahmoud | 2 |

## Morsy · Provisional

Storytelling, problem, solution, architecture and camera AI. Use the current frame and a frame 0.2 seconds earlier, six channels at 160 × 160. The classifier is MobileNetV2 width 0.35 with sigmoid output, exported to 558 KB TensorFlow Lite. Use a 0.77 threshold in five of eight frames and a 15-second cooldown. The proposed camera workflow uses YOLOv8n for vehicle localization.

On 5,107 test samples at 0.77, accuracy is 75.5%, precision 82.5%, recall 21.3%, F1 33.9%, false alarms 1.9% and AUC 0.782. Single-frame AUC is 0.733 and two-frame AUC is 0.782. The three source clips peaked at 0.55, 0.44 and 0.15. None met the threshold. Crashes outside the camera vehicle’s direct involvement remain a limitation.

## Ehab · Canva 11–13

The RSU leads a Raft-inspired adaptation. Nearby vehicles contribute camera observations whose scores depend on position, angle, distance and occlusion. A verified alert initiates roadside collection. Filter by spatial and temporal relevance, keep one usable report per vehicle with visual evidence and turn camera results into yes/no votes. Use majority only with enough reports. Return confirmed, not confirmed or unresolved with vote counts, average score and evidence. The last two outcomes leave open whether an accident occurred. Message verification alone cannot establish observation correctness.

## Mark · Canva 14–18

The trusted authority checks vehicle eligibility and key ownership and issues a pseudonym credential linking the pseudonym and public key. Vehicles sign observations with their private keys. Receivers check credentials, signatures and freshness, rejecting expired, old and repeated messages. TLS protects the RSU-to-backend link. A successful signature check does not establish a crash.

1. Prepare the network and AI model.
2. Enroll approved vehicles.
3. Send routine signed vehicle observations.
4. Initiate camera checking, warn drivers immediately on a positive check, gather reports and decide at the RSU.
5. Forward the outcome and supporting reports, verify at the backend, and update twin state and incident records.

## Abdallah · Canva 19–21 and 28

Use the AAST Sheraton map from OpenStreetMap. SUMO models movement, while OMNeT++ with Veins models communication. Simulated IEEE 802.11p carries ten position messages per vehicle per second. One RSU has about 300 m communication range and queues verification. Use the same map and traffic with no authentication, shared-key MAC, ECDSA and V1. Model cryptography with message sizes and check times. PC measurements multiplied by 20 are simulation inputs, with physical Raspberry Pi benchmarks pending.

V1 contains vehicle data, a trusted-authority credential and a vehicle signature. The RSU checks the credential and signature, accepting valid messages and rejecting invalid ones. Show the original OMNeT++ capture separately from the native explanatory scene.

Packet loss counts messages that fail to arrive. Delay measures message waiting time. Average 150 runs per point, 10,650 in total. Shading represents ±1 standard deviation when shown. The assumed limits are p95 delay below 100 ms and loss below 10%. Evaluate loss for vehicles within 80 m of the RSU. Reported capacities are about 25 cars for V1, 68 for ECDSA and 37 for ECDSA with a certificate in every message. Two checks add queueing cost. Credential caching is future work. Keep original figures until source data are available.

## Omar A · 240 seconds

- A1 (55 s). Physical and simulated observations reach infrastructure through communications. Backend verification supports vehicle-state reconstruction. Forecasting and candidate event generation are research modules. The proposed dashboard and system integration are concepts.
- A2 (65 s). 30 SUMO runs in normal, rush-hour and blocked-road scenarios, with train/validation/test split of 18/6/6 runs. Use 120 seconds of history to predict the speed bin ending 60 seconds ahead. Compare road-only to same-road plus neighboring inputs. There are 40 learned-model fits.
- A3 (60 s). Sample at 100 Hz and average five acceleration magnitudes. A configured threshold of approximately 0.717 g starts a two-second cooldown. The calibrated deterministic rule forwards a candidate to camera review. An IMU trigger alone cannot confirm an accident. Illustrative plots use synthetic samples.
- A4 (55 s). Use Omar’s actual local demo when available.
- A5 (5 s). Handover.

## Omar B · 120 seconds

### Forecasting · 55 seconds

| Model | MAE (m/s) |
| --- | --- |
| Persistence | 4.318 |
| Spatial Ridge | 3.599 |
| Spatial XGBoost | 3.378 |
| Spatial Random Forest | 3.372 |
| Spatial LSTM | 3.268 |

Lower MAE is better. Selected spatial LSTM RMSE is 4.289 m/s. MAE is 24.3% lower than persistence. Road-only LSTM MAE is 3.381 m/s, with approximately 3.34% lower MAE using neighboring-road inputs. There are 76,399 supported held-out windows and 97.58% prediction availability. Use a zero-based axis. The trials use one simulated map and await tests of real-world generalization.

### IMU benchmark · 55 seconds

| Measure | V1 | V2 |
| --- | --- | --- |
| Crash recall | 89.81% | 95.52% |
| Precision | 78.70% | 71.88% |
| Normal activation | 5.42% | 8.21% |
| Near-miss activation | 3.88% | 6.52% |
| Missed crash clips | 430 | 189 |

V2 detected 241 additional crash clips. The benchmark has 24,174 clips, 4,221 crash clips and 4,032 crash clips detected by V2. Greater recall comes with higher normal activation and lower precision. V2 was evaluated retrospectively on a previously accessed benchmark. Independent and physical validation remain pending.

### Handover · 10 seconds

The forecasting trial demonstrates predictive potential in simulation. The IMU detector identifies candidate events for further review.

## Mahmoud · Canva 31–38

Vehicle 1 uses Raspberry Pi 4B and vehicle 2 uses 3B. Each carries an MPU6050 for motion and impact, NEO-7 GPS for position and speed, an LCD for driver status and a buzzer for audible alerts. The enclosure design concept has a top shell with GPS window, sensor carrier plate, Raspberry Pi compute layer and camera/power base. Use the original concept illustration locally. It does not establish manufacturing, certification or physical validation.

Two edge nodes use a reused roadside router for Wi-Fi and local bridging. IEEE 802.11s carries local messages. The RSU forwards verified reports over TLS, and the backend updates incident records and the proposed dashboard.

### Six future directions

1. Benchmark Ed25519 signing and verification, camera inference, frame rate and message size on both Pis.
2. Evaluate credential caching and parallel workers, and test rejected forged reports and first-contact replay handling.
3. Benchmark Falcon-512 / FN-DSA and ML-DSA and investigate the earlier performance gap.
4. Collect project footage, improve camera models and extend detection to incidents outside the camera vehicle.
5. Validate IMU delay, missed events and false alarms, and stress-test voting under packet loss and malicious reports.
6. Field-test forecasting, delayed observations, partial participation and the complete monitoring dashboard.

### Limitations and conclusion

The camera uses public dashcam datasets without project camera footage. Raspberry Pi 3 runtime was not measured. The simulation uses IEEE 802.11p and modeled cryptography, while the prototype uses IEEE 802.11s. Forecasting uses one simulated map and the IMU benchmark uses clips rather than vehicle measurements.

The proposed digital twin integrates five V2I phases. Camera precision is 82.5% with 1.9% false alarms and the limitations above. IMU trigger recall is 95.52% and forecasting MAE is 24.3% lower than persistence. Authentication capacity was evaluated in simulation. Close with institutional branding and questions.
