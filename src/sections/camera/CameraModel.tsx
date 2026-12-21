import road from '../../../public/images/illustrative-road.jpg';

export function CameraModel({ step }: { step: number }) {
  return <div className="camera-model exhibit-split">
    <div className="camera-frames">
      <figure><img src={road} alt="Illustration of a camera view from a following vehicle"/><figcaption>Current frame</figcaption></figure>
      {step > 0 && <figure className="earlier-frame"><img src={road} alt="Illustrative frame input placement"/><figcaption>Earlier frame input · −0.2 s</figcaption></figure>}
    </div>
    <div className="exhibit-aside">
      <h2>{step > 1 ? 'Five of eight frames' : 'MobileNetV2'}</h2>
      <p>{step > 1 ? 'Alert threshold 0.77 · 15 s cooldown' : 'Six channels · 160 × 160 · sigmoid score'}</p>
      <small>Illustration of the input layout</small>
    </div>
  </div>;
}
