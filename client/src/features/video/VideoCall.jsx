import avatar from "../../assets/avatar.avif";
import { useEffect, useRef, useState } from "react";
import useWebRTC from "./useWebRTC";
import "./VideoCall.css";

function VideoCall({ roomId, participants, isInitiator }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { remoteStream, connectionState } = useWebRTC({
    roomId,
    localStream: stream,
    participants,
    isInitiator,
  });

  const startCamera = async () => {
    try {
      setLoading(true);
      setError("");

      const mediaStream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

      setStream(mediaStream);
    } catch (err) {
      console.error(err);
      setError("Camera/Microphone access denied or unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localVideoRef.current && stream) {
      localVideoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
    }
  }, [remoteStream]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);


return (
  <div className="video-call">
    <div className="video-card">
      <h3>Your Camera</h3>

      {stream ? (
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="local-video"
        />
      ) : (
        <div className="camera-placeholder">
  <img src={avatar} alt="Your avatar" className="camera-avatar" />
  <p>Camera is off</p>
</div>
      )}
    </div>

    <div className="video-card">
      <h3>Partner Camera</h3>

      {remoteStream ? (
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="remote-video"
        />
      ) : (
        <div className="camera-placeholder">
  <img src={avatar} alt="Partner avatar" className="camera-avatar" />
  <p>Waiting for partner...</p>
</div>
      )}
    </div>

    {!stream && (
      <button onClick={startCamera} disabled={loading}>
        {loading ? "Starting..." : "Start Camera"}
      </button>
    )}

    <p className="connection-status">
      WebRTC: {connectionState}
    </p>

    {error && <p className="error">{error}</p>}
  </div>
);


  // return (
  //   <div className="video-call">
  //     <div className="video-card">
  //       <h3>Your Camera</h3>

  //       <video
  //         ref={localVideoRef}
  //         autoPlay
  //         playsInline
  //         muted
  //         className="local-video"
  //       />
  //     </div>

  //     <div className="video-card">
  //       <h3>Partner Camera</h3>

  //       <video
  //         ref={remoteVideoRef}
  //         autoPlay
  //         playsInline
  //         className="remote-video"
  //       />

  //       {!remoteStream && (
  //         <p className="video-status">
  //           Waiting for partner...
  //         </p>
  //       )}
  //     </div>

  //     {!stream && (
  //       <button onClick={startCamera} disabled={loading}>
  //         {loading ? "Starting..." : "Start Camera"}
  //       </button>
  //     )}

  //     <p className="connection-status">
  //       WebRTC: {connectionState}
  //     </p>

  //     {error && <p className="error">{error}</p>}
  //   </div>
  // );
}

export default VideoCall;
