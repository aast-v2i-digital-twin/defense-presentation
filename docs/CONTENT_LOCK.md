# Content lock

The approved sequence totals 36 minutes. Stable scene IDs are independent of Canva slide numbering.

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

## Introduction

Storytelling, problem, solution, system architecture, transition into camera AI. Show a road scenario and the limits of what observers can see. The proposed system supports incident reporting and review. Complete real-world accident prevention has not been established.

## Consensus and protocols · Canva 11–18

Camera position, viewing angle, obstruction and distance affect scores. Different vehicles can see the same event differently. A verified alert initiates roadside checking. The RSU collects nearby reports, filters for spatial and temporal relevance, retains one report per vehicle with supporting visual evidence and converts individual camera results into yes/no votes. Apply a majority decision only with sufficient reports. The outputs are confirmed, not confirmed and unresolved. Not confirmed and unresolved do not establish that no accident occurred.

Approved vehicles receive credentials and sign messages. Receivers validate credentials and signatures, and reject old, expired and repeated messages. TLS protects the RSU-to-backend connection. A valid signature does not establish that an accident occurred.

1. Network preparation. Prepare vehicles, RSUs, backend and the AI model before deployment.
2. Enrollment. A trusted authority checks and enrolls approved vehicles.
3. Routine updates. Vehicles send signed updates. A possible incident initiates camera checking.
4. Driver warnings and report aggregation. A positive check warns nearby drivers. Neighbors may submit reports. The RSU gathers reports and makes a decision.
5. Digital twin and dashboard updates. The backend verifies reports and updates digital-twin state.

## Simulation · Canva 19–21 and 28

The AAST Sheraton map is based on OpenStreetMap. SUMO models vehicle movement. OMNeT++ with Veins models communication. One RSU receives and checks messages. The map and traffic are held constant across unsecured, shared keys, ECDSA and proposed method V1 conditions. Use Abdallah’s actual demo for Proposed Method V1 in Action.

Packet loss measures messages that do not arrive. Delay measures how long a message waits. Each point averages 150 runs, and shaded uncertainty is ±1 standard deviation. Verification times are PC measurements multiplied by 20. V1 handles approximately 25 cars per RSU versus approximately 68 for ECDSA in the reported simulation conditions. Two checks per message contribute to increased cost. Use supplied figures or raw data for plots.

## Omar A · 240 seconds

- Digital twin concept (55 s). Physical or simulated observations travel across communications to backend verification, digital-twin state reconstruction and the proposed monitoring interface. Explicitly distinguish the implemented forecasting and IMU research modules from proposed integration. The live dashboard does not exist. Any illustration must carry a visible proposed-dashboard or concept label.
- Traffic forecasting (65 s). 30 SUMO runs across normal, rush-hour and blocked-road scenarios, with train/validation/test split of 18/6/6 runs. Use 120 seconds of history to predict the target speed bin ending 60 seconds ahead. Compare road-only observations with same-road and neighboring-road inputs. Spatial information can capture nearby traffic conditions. The workflow includes 40 learned-model fits.
- IMU trigger (60 s). Sample acceleration at 100 Hz and compute a five-sample acceleration magnitude average. The configured calibrated rule triggers at approximately 0.717 g, followed by a two-second cooldown. Forward the candidate for camera review. This deterministic rule is not a trained neural-network classifier. An IMU trigger does not confirm an accident. Identify illustrative signals visibly.
- Actual demo (55 s). Use the supplied local video.
- Handover (5 s).

## Omar B · 120 seconds

### Traffic forecasting · 55 seconds

| Model | MAE (m/s) |
| --- | --- |
| Persistence | 4.318 |
| Spatial Ridge | 3.599 |
| Spatial XGBoost | 3.378 |
| Spatial Random Forest | 3.372 |
| Spatial LSTM | 3.268 |

Lower MAE is better. Selected spatial LSTM RMSE is 4.289 m/s and MAE is 24.3% lower than persistence. Road-only LSTM MAE is 3.381 m/s, with approximately 3.34% lower MAE using neighboring-road inputs. There are 76,399 supported held-out windows and 97.58% prediction availability. Use a zero-based MAE axis. These are simulated trials on one map and real-world generalization remains future work.

### IMU test benchmark · 55 seconds

| Measure | V1 | V2 |
| --- | --- | --- |
| Crash recall | 89.81% | 95.52% |
| Precision | 78.70% | 71.88% |
| Normal activation | 5.42% | 8.21% |
| Near-miss activation | 3.88% | 6.52% |
| Missed crash clips | 430 | 189 |

V2 detected 241 additional crash clips. The benchmark has 24,174 clips, 4,221 crash clips and 4,032 crash clips detected by V2. Higher crash recall comes with higher normal activation and lower precision. V2 was evaluated retrospectively on a previously accessed test benchmark. Fresh independent testing and physical hardware validation remain pending.

### Conclusion and handover · 10 seconds

Forecasting demonstrates predictive potential in simulation. The IMU detector identifies candidate events for further review.

## Hardware

Enclosure design concept with four layers, Raspberry Pi 4B and 3B variants, MPU6050 IMU, NEO-7 GPS, camera, status indicator, buzzer and power components, plus a reused router as the roadside access point. The team’s concept image is pending. The enclosure represents a design concept without manufacturing, testing or certification claims.
