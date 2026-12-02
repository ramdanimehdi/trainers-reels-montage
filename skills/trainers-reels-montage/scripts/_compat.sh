# صيغتا ffmpeg للألوان (من majedphotos/video-ad-editor، MIT): فيديو ← فريمات للرسم · فريمات المتصفح ← فيديو. لا تستعمل واحدة بلا الأخرى.
VF_FRAMES='scale=out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,colorspace=ispace=bt709:irange=tv:iprimaries=bt709:itrc=bt709:space=bt470bg:range=pc:primaries=bt709:trc=bt709:format=yuv444p,format=yuvj444p'
VF_ENCODE='colorspace=ispace=bt470bg:irange=pc:iprimaries=bt709:itrc=bt709:space=bt709:range=tv:primaries=bt709:trc=bt709:format=yuv420p,setparams=color_primaries=unknown:color_trc=unknown'
