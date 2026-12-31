/* ==============================================
   Central Industry & Field Profile Configuration
   - 공개 사이트 기본값: general + all (특정 산업에 치우치지 않는 보편적 구성)
   - 특정 산업/분야 지원 시:
     1) URL 프리셋으로 즉시 전환:
        ?industry=camera      (카메라 · 영상 SoC · 비전)
        ?industry=automotive  (자동차 · 전장 · EV/BMS)
        ?industry=robotics    (로보틱스 · 제어 · 모션)
        ?industry=iot         (임베디드 리눅스 · Edge/IoT)
        ?track=bsp | driver | firmware (분야 프리셋과 조합 가능)
     2) 전용 배포본을 만들 경우 아래 defaultIndustry / defaultTrack 1줄만 변경
=============================================== */
window.PORTFOLIO_CONFIG = {
  defaultIndustry: 'general',
  defaultTrack: 'all',

  allProjectKeys: [
    'video', 'bmsota', 'gimbal', 'verilog', 'qtledkey',
    'yolo', 'parking', 'vending', 'airdrum', 'store', 'rhythm', 'gps', 'awsslack'
  ],

  /* 분야(Field)별 대표 4개 정렬 및 카피 */
  tracks: {
    all: {
      order: ['video', 'bmsota', 'gimbal', 'verilog'],
      eyebrow: 'C / C++ · Embedded Linux · FreeRTOS · Hardware Verification',
      lead_ko: '문제 재현·설계 선택 근거·재현 가능한 검증 기준 중심의 임베디드 SW 엔지니어링. 드라이버~펌웨어~HIL 경계 추적',
      lead_en: 'Embedded software engineering grounded in reproducible fault isolation, clear trade-off rationale and measurable verification across drivers, RTOS firmware and HIL.',
      note_ko: '분야·산업 URL 프리셋 지원 (?track=bsp|driver|firmware · ?industry=camera|automotive|robotics|iot)',
      note_en: 'Supports field & industry presets (?track=bsp|driver|firmware · ?industry=camera|automotive|robotics|iot)',
      cases: [
        { tag: 'LINUX / VIDEO', href: 'posts/frame-integrity.html', ko: '파일 저장과 프레임 무결성 분리 검증', en: 'Does a saved file prove the frame is intact?' },
        { tag: 'CAN / HIL', href: 'posts/bms-fresh-ack-relay-troubleshooting.html', ko: '이전 CAN 응답의 신규 ACK 오인 차단', en: 'When a stale CAN message looks like a new ACK' },
        { tag: 'STM32 / RTOS', href: 'posts/i2c-mutex-troubleshooting.html', ko: '2-센서 공유 I²C 버스 경합·Hang 해결', en: 'Sharing one I²C bus between two sensors' }
      ]
    },
    bsp: {
      order: ['video', 'qtledkey', 'bmsota', 'gimbal'],
      eyebrow: 'Embedded Linux BSP · Kernel Driver · Bootloader / Flash · HIL',
      lead_ko: 'Linux 문자 장치·크로스 컴파일·Flash 파티셔닝·HIL 검증 기반 보드~OS 경계 데이터 경로 증거 추적',
      lead_en: 'From Linux character drivers and cross-compiled kernel modules to Flash partitioning and HIL verification, tracing board-to-OS boundaries with reproducible evidence.',
      note_ko: 'BSP & Linux 포커스 — 드라이버 · 커널 모듈 · OTA/Flash · RTOS 우선 정렬',
      note_en: 'BSP & Linux focus — Drivers · Kernel module · OTA/Flash · RTOS prioritized',
      cases: [
        { tag: 'LINUX / VIDEO', href: 'posts/frame-integrity.html', ko: '파일 저장과 프레임 무결성 분리 검증', en: 'Does a saved file prove the frame is intact?' },
        { tag: 'LINUX / CHARDEV', href: 'posts/qt-ledkey-device-file-event-loop.html', ko: '/dev/ledkey · Qt 이벤트 루프 연동 분석', en: 'Connecting /dev/ledkey to the Qt event loop' },
        { tag: 'FLASH / OTA', href: 'posts/evse-flash-overlap-troubleshooting.html', ko: 'EVSE Flash 파티션 경계 침범 분석', en: 'Tracing EVSE Flash partition overlap' }
      ]
    },
    driver: {
      order: ['video', 'qtledkey', 'gimbal', 'verilog'],
      eyebrow: 'Linux Device Driver · STM32 HAL / Register · I²C / UART / CAN',
      lead_ko: 'open/read/ioctl 문자 장치 인터페이스~I²C 경합·9-Clock 복구·DHT11 1-Wire 타이밍 하드웨어 경계 디버깅',
      lead_en: 'Debugging hardware boundaries from Linux character-device contracts (open/read/ioctl) to I²C bus contention, 9-clock recovery and 1-Wire timing.',
      note_ko: 'Device Driver 포커스 — Linux 드라이버 · I²C/EXTI · 1-Wire/UART 우선 정렬',
      note_en: 'Device Driver focus — Linux drivers · I²C/EXTI · 1-Wire/UART prioritized',
      cases: [
        { tag: 'LINUX / CHARDEV', href: 'posts/qt-ledkey-device-file-event-loop.html', ko: '/dev/ledkey · Qt 이벤트 루프 연동 분석', en: 'Connecting /dev/ledkey to the Qt event loop' },
        { tag: 'LINUX / VIDEO', href: 'posts/frame-integrity.html', ko: '파일 저장과 프레임 무결성 분리 검증', en: 'Does a saved file prove the frame is intact?' },
        { tag: 'STM32 / I²C', href: 'posts/i2c-mutex-troubleshooting.html', ko: '2-센서 공유 I²C 버스 경합·Hang 해결', en: 'Sharing one I²C bus between two sensors' }
      ]
    },
    firmware: {
      order: ['bmsota', 'gimbal', 'verilog', 'gps'],
      eyebrow: 'STM32 · FreeRTOS · Bare-metal C · OTA / CAN HIL · Verilog',
      lead_ko: 'RTOS 시간 예산·OTA 전원 차단 방어·CAN/HIL 오라클 검증·Bare-metal 메모리 최적화 기반 실시간 제어 신뢰성 확보',
      lead_en: 'Building reliable real-time firmware through RTOS timing budgets, power-loss-safe OTA design, CAN/HIL oracle checks and bare-metal memory optimization.',
      note_ko: 'Firmware & HIL 포커스 — BMS OTA · FreeRTOS · Verilog · Bare-metal 우선 정렬',
      note_en: 'Firmware & HIL focus — BMS OTA · FreeRTOS · Verilog · Bare-metal prioritized',
      cases: [
        { tag: 'CAN / HIL', href: 'posts/bms-fresh-ack-relay-troubleshooting.html', ko: '이전 CAN 응답의 신규 ACK 오인 차단', en: 'When a stale CAN message looks like a new ACK' },
        { tag: 'OTA / POWER', href: 'posts/ota-power-loss-gap-troubleshooting.html', ko: 'OTA 전원 차단 부팅 불가 구간 차단', en: 'Closing the OTA power-loss brick window' },
        { tag: 'RTOS / BUDGET', href: 'posts/stm32-gimbal-resource-analysis.html', ko: '20ms 제어 주기 I²C 12.6% 병목 분석', en: '12.6% I²C bottleneck inside a 20ms loop' }
      ]
    }
  },

  /* 산업(Industry)별 즉각 맞춤 프리셋 — URL ?industry=camera|automotive|robotics|iot */
  industries: {
    general: null, // 기본 tracks 설정 그대로 사용
    camera: {
      label_ko: '카메라 · 영상 SoC · 비전',
      label_en: 'Camera · Video SoC · Vision',
      order: ['video', 'qtledkey', 'yolo', 'gimbal'],
      eyebrow: 'Video SoC · Embedded Linux · DMA / CRC · Qt / OpenCV · TensorRT',
      lead_ko: '영상 SoC 프레임 버퍼 읽기 경로·CRC 무결성 검증, Qt/OpenCV 스레드 안전성 및 Jetson TensorRT FP16 추론 최적화 경험 집중 구성',
      lead_en: 'Focused on video SoC frame-buffer read paths and CRC integrity, Qt/OpenCV thread safety, and measured Jetson TensorRT FP16 optimization.',
      cases: [
        { tag: 'LINUX / VIDEO', href: 'posts/frame-integrity.html', ko: '파일 저장과 프레임 무결성 분리 검증', en: 'Does a saved file prove the frame is intact?' },
        { tag: 'QT / OPENCV', href: 'posts/qt-opencv-thread-safety-troubleshooting.html', ko: 'Qt·OpenCV 작업 스레드 GUI 경쟁 분석', en: 'Qt/OpenCV worker-thread GUI race analysis' },
        { tag: 'LINUX / CHARDEV', href: 'posts/qt-ledkey-device-file-event-loop.html', ko: '/dev/ledkey · Qt 이벤트 루프 연동 분석', en: 'Connecting /dev/ledkey to the Qt event loop' }
      ],
      resumeCategoryOrder: ['bsp', 'verif', 'fw'],
      resumeSummary_ko: '임베디드시스템전공(학점 4.17/4.5). 영상 SoC Linux 드라이버~HTTP API~PC 프레임 무결성 검증, Qt/OpenCV 스레드 안전성 분석, Jetson TensorRT FP16 지연 최적화 및 STM32 자세 제어 펌웨어 경험',
      resumeSummary_en: 'Embedded Systems Engineering graduate (B.S., GPA 4.17/4.5) focused on video SoC frame-path integrity (Linux driver → HTTP API → PC client), Qt/OpenCV thread safety, measured Jetson TensorRT FP16 optimization and real-time STM32 control.'
    },
    automotive: {
      label_ko: '자동차 · 전장 · EV/BMS',
      label_en: 'Automotive · EV / BMS · HIL',
      order: ['bmsota', 'gimbal', 'verilog', 'video'],
      eyebrow: 'CAN (500kbps) · OTA Bootloader · STM32 FreeRTOS · Offline HIL · Fail-Safe',
      lead_ko: 'BMS·EVSE CAN 통신·Flash 파티션 경계·오프라인 HIL 오라클 검증과 STM32 FreeRTOS I²C/CLI Fail-Safe 설계 중심 구성',
      lead_en: 'Focused on BMS/EVSE CAN communication, Flash partition safety, offline Raspberry Pi HIL oracles, and STM32 FreeRTOS fail-safe firmware.',
      cases: [
        { tag: 'CAN / HIL', href: 'posts/bms-fresh-ack-relay-troubleshooting.html', ko: '이전 CAN 응답의 신규 ACK 오인 차단', en: 'When a stale CAN message looks like a new ACK' },
        { tag: 'FLASH / OTA', href: 'posts/evse-flash-overlap-troubleshooting.html', ko: 'EVSE Flash 파티션 경계 침범 분석', en: 'Tracing EVSE Flash partition overlap' },
        { tag: 'OTA / POWER', href: 'posts/ota-power-loss-gap-troubleshooting.html', ko: 'OTA 전원 차단 부팅 불가 구간 차단', en: 'Closing the OTA power-loss brick window' }
      ],
      resumeCategoryOrder: ['verif', 'fw', 'bsp'],
      resumeSummary_ko: '임베디드시스템전공(학점 4.17/4.5). BMS·EVSE CAN/OTA 요구사항 36건 명세화·오프라인 HIL 검증 파이프라인, STM32 FreeRTOS I²C 버스 예산·Fail-Safe 복구 및 FPGA/Linux 드라이버 경계 검증 경험',
      resumeSummary_en: 'Embedded Systems Engineering graduate (B.S., GPA 4.17/4.5) experienced in BMS/EVSE CAN & OTA verification (36 SWRS/TS requirements, offline RPi HIL CI), STM32 FreeRTOS fail-safe timing budgets, and hardware-to-OS boundary debugging.'
    },
    robotics: {
      label_ko: '로보틱스 · 제어 · 모션',
      label_en: 'Robotics · Control · Motion',
      order: ['gimbal', 'parking', 'verilog', 'yolo'],
      eyebrow: 'STM32 FreeRTOS · 9-Axis IMU Fusion · PWM Control · Edge Vision · FPGA',
      lead_ko: 'FreeRTOS 6-Task 실시간 자세 제어·센서 융합·서보 보간, 주행 실측 다항식 보정(DBpia 논문) 및 Edge 비전 파이프라인 중심 구성',
      lead_en: 'Focused on 6-task FreeRTOS attitude control, 9-axis sensor fusion, float PWM smoothing, empirical polynomial calibration (DBpia paper) and Edge vision.',
      cases: [
        { tag: 'RTOS / CONTROL', href: 'posts/stm32-gimbal-failsafe-architecture.html', ko: 'STM32 3축 짐벌 실시간 제어·Fail-Safe', en: 'STM32 3-axis gimbal control & fail-safe' },
        { tag: 'RTOS / BUDGET', href: 'posts/stm32-gimbal-resource-analysis.html', ko: '20ms 제어 주기 I²C 12.6% 병목 분석', en: '12.6% I²C bottleneck inside a 20ms loop' },
        { tag: 'STM32 / I²C', href: 'posts/i2c-mutex-troubleshooting.html', ko: '2-센서 공유 I²C 버스 경합·Hang 해결', en: 'Sharing one I²C bus between two sensors' }
      ],
      resumeCategoryOrder: ['fw', 'bsp', 'verif'],
      resumeSummary_ko: '임베디드시스템전공(학점 4.17/4.5). STM32 FreeRTOS 6-Task 자세 제어·I²C/EXTI 동기화·Fail-Safe 복구, 자율주차 다항식 오차 보정(DBpia 논문) 및 Jetson Nano TensorRT 비전 추론 경험',
      resumeSummary_en: 'Embedded Systems Engineering graduate (B.S., GPA 4.17/4.5) focused on STM32 FreeRTOS 6-task attitude control, I2C/EXTI fail-safe recovery, empirical polynomial motor calibration (DBpia paper) and Jetson TensorRT vision pipelines.'
    },
    iot: {
      label_ko: '임베디드 리눅스 · Edge / IoT',
      label_en: 'Embedded Linux · Edge / IoT',
      order: ['video', 'qtledkey', 'vending', 'gps'],
      eyebrow: 'Embedded Linux · POSIX C Socket · MQTT / Gateway · Bare-Metal AVR',
      lead_ko: 'Linux 문자 장치·POSIX C 소켓/Bluetooth 브리지·MQTT Edge 게이트웨이 및 2KB RAM Bare-metal 펌웨어 최적화 중심 구성',
      lead_en: 'Focused on Linux character devices, POSIX C socket/Bluetooth bridges, MQTT edge gateways and 2KB-RAM bare-metal firmware optimization.',
      cases: [
        { tag: 'LINUX / CHARDEV', href: 'posts/qt-ledkey-device-file-event-loop.html', ko: '/dev/ledkey · Qt 이벤트 루프 연동 분석', en: 'Connecting /dev/ledkey to the Qt event loop' },
        { tag: 'TCP / SQLITE', href: 'posts/qt-tcp-framing-troubleshooting.html', ko: 'TCP 스트림 프레이밍·SQLite 저장 개선', en: 'TCP stream framing & SQLite reliability' },
        { tag: 'LINUX / VIDEO', href: 'posts/frame-integrity.html', ko: '파일 저장과 프레임 무결성 분리 검증', en: 'Does a saved file prove the frame is intact?' }
      ],
      resumeCategoryOrder: ['bsp', 'verif', 'fw'],
      resumeSummary_ko: '임베디드시스템전공(학점 4.17/4.5). Linux 문자 장치·POSIX C 소켓/Bluetooth 브리지·Raspberry Pi Edge 게이트웨이 및 ATmega328P Bare-metal 메모리 절감(RAM 53.8%·Flash 59.9%) 경험',
      resumeSummary_en: 'Embedded Systems Engineering graduate (B.S., GPA 4.17/4.5) experienced in Linux character devices, POSIX C socket/Bluetooth bridges, Raspberry Pi MQTT edge gateways and bare-metal AVR memory optimization (-53.8% RAM / -59.9% Flash).'
    }
  },

  /* BSP 4계층 스택 맵 매핑 */
  projectLayers: {
    video:    ['userspace', 'kernel', 'hw'],
    qtledkey: ['userspace', 'kernel', 'boot'],
    bmsota:   ['userspace', 'boot', 'hw'],
    gimbal:   ['kernel', 'hw'],
    verilog:  ['hw'],
    yolo:     ['userspace', 'hw'],
    parking:  ['userspace', 'hw'],
    vending:  ['userspace', 'hw'],
    airdrum:  ['userspace', 'hw'],
    store:    ['userspace', 'hw'],
    rhythm:   ['userspace'],
    gps:      ['boot', 'hw'],
    awsslack: ['userspace']
  },

  layerNotes: {
    userspace: [
      { href: 'posts/frame-integrity.html', ko: '프레임 수신 길이·CRC 검증', en: 'Frame length & CRC checks' },
      { href: 'posts/qt-tcp-framing-troubleshooting.html', ko: 'Qt TCP 프레이밍·SQLite', en: 'Qt TCP framing & SQLite' },
      { href: 'posts/qt-opencv-thread-safety-troubleshooting.html', ko: 'Qt OpenCV 스레드 안전성', en: 'Qt OpenCV thread safety' }
    ],
    kernel: [
      { href: 'posts/qt-ledkey-device-file-event-loop.html', ko: '/dev/ledkey × Qt 이벤트 루프', en: '/dev/ledkey × Qt event loop' },
      { href: 'posts/i2c-mutex-troubleshooting.html', ko: 'I²C 공유 버스 Mutex 중재', en: 'Shared I²C Mutex arbitration' },
      { href: 'posts/stm32-gimbal-failsafe-architecture.html', ko: 'FreeRTOS 6-Task · Fail-Safe', en: 'FreeRTOS 6-Task & Fail-Safe' }
    ],
    boot: [
      { href: 'posts/evse-flash-overlap-troubleshooting.html', ko: 'EVSE Flash 파티션 경계 분석', en: 'EVSE Flash partition overlap' },
      { href: 'posts/ota-power-loss-gap-troubleshooting.html', ko: 'OTA 전원 차단 부팅 불가 방어', en: 'OTA power-loss brick defense' },
      { href: 'posts/stm32-gimbal-resource-analysis.html', ko: '512KB Flash OTA 파티셔닝', en: '512KB Flash OTA partitioning' }
    ],
    hw: [
      { href: 'posts/fpga-dht11-uart-reliability.html', ko: 'FPGA DHT11 1-Wire · UART 8N1', en: 'FPGA DHT11 1-Wire & UART 8N1' },
      { href: 'posts/bms-fresh-ack-relay-troubleshooting.html', ko: 'CAN Fresh ACK 릴레이 판정', en: 'CAN fresh-ACK relay criteria' },
      { href: 'posts/usb-can-zero-frame-troubleshooting.html', ko: 'USB-CAN 0프레임 인프라 분리', en: 'USB-CAN zero-frame isolation' }
    ]
  }
};
